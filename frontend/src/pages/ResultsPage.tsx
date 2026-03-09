import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { getJobStatus, getResults, getExportUrl } from '../api/client';
import { JobStatus } from '../types';
import SentimentDistributionChart from '../components/charts/SentimentDistributionChart';
import KeywordsChart from '../components/charts/KeywordsChart';
import DemographicsChart from '../components/charts/DemographicsChart';
import LocationChart from '../components/charts/LocationChart';
import TimelineChart from '../components/charts/TimelineChart';
import CommentsTable from '../components/CommentsTable';
import StatusProgress from '../components/StatusProgress';
import ExportButtons from '../components/ExportButtons';
import SummaryCards from '../components/SummaryCards';
import { ArrowLeft } from 'lucide-react';

export default function ResultsPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const [sentimentFilter, setSentimentFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data: status } = useQuery({
    queryKey: ['status', jobId],
    queryFn: () => getJobStatus(jobId!),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return 3000;
      const s: JobStatus = data.status;
      return (s === 'completed' || s === 'failed') ? false : 3000;
    },
    enabled: !!jobId,
  });

  const { data: results, isLoading: resultsLoading } = useQuery({
    queryKey: ['results', jobId, page, sentimentFilter],
    queryFn: () => getResults(jobId!, page, 50, sentimentFilter || undefined),
    enabled: !!jobId && status?.status === 'completed',
    staleTime: 60000,
  });

  const isProcessing = status && !['completed', 'failed'].includes(status.status);
  const isCompleted = status?.status === 'completed';
  const isFailed = status?.status === 'failed';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back button */}
      <button onClick={() => navigate('/')} className="btn-secondary mb-6">
        <ArrowLeft className="w-4 h-4" />
        New Analysis
      </button>

      {/* Status card */}
      {status && (
        <div className="glass-card p-6 mb-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">Platform</span>
                <span className="text-sky-400 capitalize font-medium">{status.platform}</span>
              </div>
              <p className="text-slate-300 text-sm break-all max-w-2xl">{status.url}</p>
            </div>
            {isCompleted && <ExportButtons jobId={jobId!} />}
          </div>

          {isProcessing && <StatusProgress status={status} />}

          {isFailed && (
            <div className="mt-4 text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg p-4 text-sm">
              <strong>Analysis failed:</strong> {status.error || 'Unknown error occurred'}
            </div>
          )}

          {isCompleted && (
            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className="text-emerald-400">&#10003; Analysis complete</span>
              <span className="text-slate-500">&bull;</span>
              <span className="text-slate-400">{status.totalComments.toLocaleString()} comments analyzed</span>
            </div>
          )}
        </div>
      )}

      {/* Results Dashboard */}
      {isCompleted && results?.summary && (
        <>
          <SummaryCards summary={results.summary} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <SentimentDistributionChart summary={results.summary} />
            <KeywordsChart keywords={results.summary.topKeywords} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <DemographicsChart demographics={results.summary.demographics} />
            <LocationChart locations={results.summary.locations} />
          </div>

          {Object.keys(results.summary.timeline).length > 0 && (
            <div className="mb-6">
              <TimelineChart timeline={results.summary.timeline} />
            </div>
          )}

          <CommentsTable
            comments={results.comments}
            sentimentFilter={sentimentFilter}
            onSentimentFilter={(f) => { setSentimentFilter(f); setPage(1); }}
            onPageChange={setPage}
            loading={resultsLoading}
          />
        </>
      )}

      {/* Loading skeleton for results */}
      {isCompleted && resultsLoading && !results && (
        <div className="glass-card p-8 text-center text-slate-400">
          <div className="animate-pulse">Loading analysis results...</div>
        </div>
      )}
    </div>
  );
}
