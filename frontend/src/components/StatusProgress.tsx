import { Loader2 } from 'lucide-react';

interface Props {
  status: {
    status: string;
    progress: number;
    totalComments: number;
    processedComments: number;
  };
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Queued for processing...',
  scraping: 'Scraping comments with headless browser...',
  analyzing: 'Running AI sentiment analysis...',
};

export default function StatusProgress({ status }: Props) {
  const progress = status.progress || 0;
  const label = STATUS_LABELS[status.status] || 'Processing...';

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center gap-2 text-sm text-slate-300">
        <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
        <span>{label}</span>
        {status.processedComments > 0 && (
          <span className="text-slate-500">({status.processedComments.toLocaleString()} found so far)</span>
        )}
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sky-600 to-sky-400 rounded-full transition-all duration-1000"
          style={{ width: `${Math.max(5, progress)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-500">
        <span>Status: {status.status}</span>
        <span>{progress}%</span>
      </div>
    </div>
  );
}
