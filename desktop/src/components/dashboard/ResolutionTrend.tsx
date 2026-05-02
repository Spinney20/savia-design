import { useId } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import type { IssueReportDto } from '@ssm/shared';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ro } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { staggerItem } from '@/lib/animations';

interface ResolutionTrendProps {
  issues: IssueReportDto[];
}

export function ResolutionTrend({ issues }: ResolutionTrendProps) {
  const gid = useId().replace(/:/g, '');
  const now = new Date();
  const data = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(now, 5 - i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const reported = issues.filter((is) =>
      isWithinInterval(new Date(is.reportedAt), { start, end }),
    ).length;
    const resolved = issues.filter((is) =>
      is.resolvedAt && isWithinInterval(new Date(is.resolvedAt), { start, end }),
    ).length;
    return { month: format(date, 'MMM', { locale: ro }), reported, resolved };
  });

  return (
    <motion.div variants={staggerItem} className="chart-card">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Tendință rezolvare</h3>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`reported-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id={`resolved-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#16a34a" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 32px rgba(0,0,0,0.08)', fontSize: 13 }} />
          <Area type="monotone" dataKey="reported" name="Raportate" stroke="#ef4444" strokeWidth={2.5} fill={`url(#reported-${gid})`} dot={false} activeDot={{ r: 5, strokeWidth: 2, fill: '#fff', stroke: '#ef4444' }} />
          <Area type="monotone" dataKey="resolved" name="Rezolvate" stroke="#16a34a" strokeWidth={2.5} fill={`url(#resolved-${gid})`} dot={false} activeDot={{ r: 5, strokeWidth: 2, fill: '#fff', stroke: '#16a34a' }} />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
