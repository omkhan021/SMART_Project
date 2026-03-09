import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Summary } from '../../types';

interface Props { demographics: Summary['demographics']; }

export default function DemographicsChart({ demographics }: Props) {
  const genderData = Object.entries(demographics.gender || {})
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({ name: k.charAt(0).toUpperCase() + k.slice(1), value: v }));

  const ageData = Object.entries(demographics.age || {})
    .filter(([, v]) => v > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => ({ range: k, count: v }));

  const GENDER_COLORS: Record<string, string> = { Male: '#60a5fa', Female: '#f472b6', Unknown: '#64748b' };

  return (
    <div className="glass-card p-6">
      <h3 className="font-semibold text-white mb-4">Demographics</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500 mb-2 text-center">Gender</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={genderData} cx="50%" cy="50%" outerRadius={65} dataKey="value" paddingAngle={3}>
                {genderData.map((entry, i) => (
                  <Cell key={i} fill={GENDER_COLORS[entry.name] || '#64748b'} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => [v, '']}
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
              />
              <Legend formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 12 }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div>
          <p className="text-xs text-slate-500 mb-2 text-center">Age Range</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={ageData} margin={{ left: -10 }}>
              <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
