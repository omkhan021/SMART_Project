import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TopKeyword } from '../../types';

interface Props { keywords: TopKeyword[]; }

export default function KeywordsChart({ keywords }: Props) {
  const data = keywords.slice(0, 15).map(k => ({ word: k.word, count: k.count }));

  return (
    <div className="glass-card p-6">
      <h3 className="font-semibold text-white mb-4">Top Keywords &amp; Phrases</h3>
      {data.length === 0 ? (
        <div className="text-slate-500 text-center py-8">No keywords extracted</div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20, top: 0, bottom: 0 }}>
            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="word" tick={{ fill: '#cbd5e1', fontSize: 12 }} width={100} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={`hsl(${200 + i * 8}, 80%, ${60 - i * 2}%)`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
