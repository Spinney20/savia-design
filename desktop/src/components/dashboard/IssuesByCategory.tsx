import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import type { IssueReportDto } from '@ssm/shared';
import { motion } from 'framer-motion';
import { staggerItem } from '@/lib/animations';

const COLORS = ['#104d78', '#7c3aed', '#0d9488', '#f59e0b', '#ef4444', '#6366f1'];

interface IssuesByCategoryProps {
  issues: IssueReportDto[];
}

export function IssuesByCategory({ issues }: IssuesByCategoryProps) {
  const categoryMap = new Map<string, number>();
  for (const issue of issues) {
    const cat = issue.categoryName ?? 'Necategorizat';
    categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + 1);
  }

  const data = Array.from(categoryMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const total = issues.length;

  if (total === 0) {
    return (
      <motion.div variants={staggerItem} className="chart-card">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Probleme pe categorii</h3>
        <div className="flex items-center justify-center h-[160px] text-sm text-gray-400">
          Nu există probleme raportate.
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div variants={staggerItem} className="chart-card">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Probleme pe categorii</h3>
      <div className="flex items-center">
        <div className="relative w-40 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.slice(0, COLORS.length)}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                dataKey="value"
                stroke="none"
                animationBegin={200}
                animationDuration={800}
              >
                {data.map((entry, i) => (
                  <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.08)', fontSize: 13 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-gray-900">{total}</span>
          </div>
        </div>
        <div className="flex-1 ml-4 space-y-2">
          {data.slice(0, COLORS.length).map((d, i) => (
            <div key={d.name} className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="text-xs text-gray-600 truncate flex-1">{d.name}</span>
              <span className="text-xs font-semibold text-gray-900 tabular-nums">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
