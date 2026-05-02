import { useId } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { InspectionDto } from '@ssm/shared';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ro } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { staggerItem } from '@/lib/animations';

interface InspectionChartProps {
  inspections: InspectionDto[];
}

export function InspectionChart({ inspections }: InspectionChartProps) {
  const gradientId = useId().replace(/:/g, '');
  const now = new Date();
  const data = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(now, 5 - i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const count = inspections.filter((ins) =>
      isWithinInterval(new Date(ins.createdAt), { start, end }),
    ).length;
    return {
      month: format(date, 'MMM', { locale: ro }),
      count,
    };
  });

  const hasData = data.some((d) => d.count > 0);

  return (
    <motion.div variants={staggerItem} className="chart-card">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Inspecții / lună</h3>
      {!hasData ? (
        <div className="flex items-center justify-center h-[220px] text-sm text-gray-400">
          Nu există date pentru perioada selectată.
        </div>
      ) : (
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={32}>
          <defs>
            <linearGradient id={`bar-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2188de" stopOpacity={1} />
              <stop offset="100%" stopColor="#104d78" stopOpacity={1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.08)', fontSize: 13 }}
            cursor={{ fill: 'rgba(16,77,120,0.04)' }}
          />
          <Bar dataKey="count" name="Inspecții" fill={`url(#bar-${gradientId})`} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      )}
    </motion.div>
  );
}
