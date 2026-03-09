import { Comment } from '../types';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

interface Props {
  comments: {
    data: Comment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  sentimentFilter: string;
  onSentimentFilter: (f: string) => void;
  onPageChange: (page: number) => void;
  loading: boolean;
}

const SENTIMENT_STYLES: Record<string, string> = {
  positive: 'sentiment-positive',
  negative: 'sentiment-negative',
  neutral: 'sentiment-neutral',
};

// The backend returns SQLite snake_case fields; cast to access them safely
type RawComment = Comment & {
  sentiment_score?: number;
  age_range?: string | null;
  display_name?: string;
  profile_url?: string | null;
};

export default function CommentsTable({ comments, sentimentFilter, onSentimentFilter, onPageChange, loading }: Props) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h3 className="font-semibold text-white">
          Comments
          <span className="ml-2 text-sm text-slate-500">({comments.total.toLocaleString()} total)</span>
        </h3>
        <div className="flex gap-2">
          {['', 'positive', 'negative', 'neutral'].map((f) => (
            <button
              key={f || 'all'}
              onClick={() => onSentimentFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                sentimentFilter === f
                  ? 'bg-sky-500 border-sky-500 text-white'
                  : 'border-slate-600 text-slate-400 hover:border-slate-500'
              }`}
            >
              {f || 'All'}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-left">
              <th className="pb-3 text-slate-500 font-medium pr-4">User</th>
              <th className="pb-3 text-slate-500 font-medium pr-4">Comment</th>
              <th className="pb-3 text-slate-500 font-medium pr-4 whitespace-nowrap">Sentiment</th>
              <th className="pb-3 text-slate-500 font-medium pr-4">Score</th>
              <th className="pb-3 text-slate-500 font-medium pr-4">Gender</th>
              <th className="pb-3 text-slate-500 font-medium pr-4">Age</th>
              <th className="pb-3 text-slate-500 font-medium">Location</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-slate-500">Loading...</td></tr>
            ) : comments.data.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-slate-500">No comments found</td></tr>
            ) : (
              comments.data.map((comment) => {
                const raw = comment as RawComment;
                const displayName = raw.display_name ?? comment.displayName;
                const profileUrl = raw.profile_url ?? comment.profileUrl;
                const sentimentScore = raw.sentiment_score ?? comment.sentimentScore;
                const ageRange = raw.age_range ?? comment.ageRange;

                return (
                  <tr key={comment.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <span className="text-slate-300 font-medium">{displayName || comment.username}</span>
                        {profileUrl && (
                          <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-sky-400">
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">@{comment.username}</div>
                    </td>
                    <td className="py-3 pr-4 max-w-xs">
                      <p className="text-slate-300 line-clamp-2">{comment.content}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${SENTIMENT_STYLES[comment.sentiment] || ''}`}>
                        {comment.sentiment}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-400 font-mono text-xs whitespace-nowrap">
                      {sentimentScore >= 0 ? '+' : ''}{sentimentScore?.toFixed(2)}
                    </td>
                    <td className="py-3 pr-4 text-slate-400 capitalize text-xs">{comment.gender || '—'}</td>
                    <td className="py-3 pr-4 text-slate-400 text-xs">{ageRange || '—'}</td>
                    <td className="py-3 text-slate-400 text-xs">{comment.location || '—'}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {comments.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-700">
          <span className="text-sm text-slate-500">
            Page {comments.page} of {comments.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(comments.page - 1)}
              disabled={comments.page <= 1}
              className="btn-secondary text-sm disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onPageChange(comments.page + 1)}
              disabled={comments.page >= comments.totalPages}
              className="btn-secondary text-sm disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
