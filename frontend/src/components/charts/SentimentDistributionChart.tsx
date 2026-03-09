import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Summary } from '../../types';

interface Props { summary: Summary; }

const COLORS = { positive: '#10b981', negative: '#f43f5e', neutral: '#64748b' };

export default function SentimentDistributionChart({ summary }: Props) {
  const data = [
    { name: 'Positive', value: parseFloat(summary.positivePct.toFixed(1)), color: COLORS.positive },
    { name: 'Negative', value: parseFloat(summary.negativePct.toFixed(1)), color: COLORS.negative },
    { name: 'Neutral', value: parseFloat(summary.neutralPct.toFixed(1)), color: COLORS.neutral },
  ].filter(d => d.value > 0);

  return (
    <div className="glass-card p-6">
      <h3 className="font-semibold text-white mb-4">Sentiment Distribution</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [`${value}%`, '']}
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
          />
          <Legend
            formatter={(value) => <span style={{ color: '#94a3b8' }}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
