import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props { locations: Record<string, number>; }

export default function LocationChart({ locations }: Props) {
  const data = Object.entries(locations)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 12)
    .map(([name, count]) => ({ name, count }));

  return (
    <div className="glass-card p-6">
      <h3 className="font-semibold text-white mb-4">Geographic Distribution</h3>
      {data.length === 0 ? (
        <div className="text-slate-500 text-center py-8 text-sm">
          No location data available.<br />
          <span className="text-xs">Location is inferred from &ldquo;Account based in&rdquo; on profile pages.</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#cbd5e1', fontSize: 11 }} width={120} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={`hsl(${160 + i * 15}, 70%, ${55 - i}%)`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
