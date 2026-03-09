import { TrendingUp, TrendingDown, Minus, MessageSquare } from 'lucide-react';
import { Summary } from '../types';

interface Props { summary: Summary; }

export default function SummaryCards({ summary }: Props) {
  const score = summary.avgSentimentScore;
  const scoreColor = score > 0.2 ? 'text-emerald-400' : score < -0.2 ? 'text-red-400' : 'text-slate-400';

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="glass-card p-5">
        <div className="flex items-center gap-2 text-emerald-400 mb-2">
          <TrendingUp className="w-4 h-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Positive</span>
        </div>
        <div className="text-3xl font-bold text-emerald-400">{summary.positivePct.toFixed(1)}%</div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${summary.positivePct}%` }} />
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center gap-2 text-red-400 mb-2">
          <TrendingDown className="w-4 h-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Negative</span>
        </div>
        <div className="text-3xl font-bold text-red-400">{summary.negativePct.toFixed(1)}%</div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
          <div className="h-full bg-red-500 rounded-full" style={{ width: `${summary.negativePct}%` }} />
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center gap-2 text-slate-400 mb-2">
          <Minus className="w-4 h-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Neutral</span>
        </div>
        <div className="text-3xl font-bold text-slate-300">{summary.neutralPct.toFixed(1)}%</div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2">
          <div className="h-full bg-slate-500 rounded-full" style={{ width: `${summary.neutralPct}%` }} />
        </div>
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center gap-2 text-sky-400 mb-2">
          <MessageSquare className="w-4 h-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Avg Score</span>
        </div>
        <div className={`text-3xl font-bold ${scoreColor}`}>
          {score >= 0 ? '+' : ''}{score.toFixed(3)}
        </div>
        <div className="text-xs text-slate-500 mt-1">-1.0 (neg) to +1.0 (pos)</div>
      </div>
    </div>
  );
}
