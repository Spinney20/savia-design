import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import type { InspectionDto, IssueReportDto } from '@ssm/shared';
import { ClipboardCheck, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerItem, staggerContainer } from '@/lib/animations';
import { StatusBadge } from '@/components/ui';

interface RecentActivityProps {
  inspections: InspectionDto[];
  issues: IssueReportDto[];
}

type ActivityItem =
  | { type: 'inspection'; data: InspectionDto; date: Date }
  | { type: 'issue'; data: IssueReportDto; date: Date };

export function RecentActivity({ inspections, issues }: RecentActivityProps) {
  const navigate = useNavigate();

  const items: ActivityItem[] = [
    ...inspections.map((d) => ({ type: 'inspection' as const, data: d, date: new Date(d.createdAt) })),
    ...issues.map((d) => ({ type: 'issue' as const, data: d, date: new Date(d.createdAt) })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 8);

  return (
    <motion.div variants={staggerItem} className="chart-card">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Activitate recentă</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">Nicio activitate recentă.</p>
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-1">
          {items.map((item) => (
            <motion.button
              key={item.data.uuid}
              variants={staggerItem}
              onClick={() => navigate(item.type === 'inspection' ? `/inspections/${item.data.uuid}` : `/issues/${item.data.uuid}`)}
              className="w-full flex items-center gap-3 py-2 px-2.5 -mx-1 rounded-lg hover:bg-gray-50/80 transition-all duration-150 text-left group"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                item.type === 'inspection' ? 'bg-primary-50' : 'bg-warning-50'
              }`}>
                {item.type === 'inspection' ? (
                  <ClipboardCheck size={15} className="text-primary" />
                ) : (
                  <AlertCircle size={15} className="text-warning-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 truncate group-hover:text-primary transition-colors">
                  {item.type === 'inspection' ? item.data.templateName : item.data.title}
                </p>
                <p className="text-xs text-gray-400">
                  {format(item.date, 'dd MMM, HH:mm', { locale: ro })}
                </p>
              </div>
              <StatusBadge
                status={item.data.status}
                type={item.type === 'inspection' ? 'inspection' : 'issue'}
              />
            </motion.button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
