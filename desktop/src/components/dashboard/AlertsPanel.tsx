import type { IssueReportDto } from '@ssm/shared';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerItem, staggerContainer } from '@/lib/animations';
import { SeverityBadge } from '@/components/ui';

interface AlertsPanelProps {
  criticalIssues: IssueReportDto[];
}

export function AlertsPanel({ criticalIssues }: AlertsPanelProps) {
  const navigate = useNavigate();

  if (criticalIssues.length === 0) {
    return (
      <motion.div variants={staggerItem} className="chart-card">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Alerte</h3>
        <div className="flex items-center gap-3 py-4">
          <div className="w-10 h-10 rounded-full bg-success-50 flex items-center justify-center">
            <span className="text-success-600 text-lg">✓</span>
          </div>
          <p className="text-sm text-gray-600">Nu există alerte critice.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div variants={staggerItem} className="chart-card border-danger-100/60 dark:border-danger-900/40">
      <div className="flex items-center gap-2 mb-3">
        <div className="relative">
          <AlertTriangle size={16} className="text-danger" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-danger animate-pulse-soft" />
        </div>
        <h3 className="text-sm font-semibold text-danger">
          Alerte critice ({criticalIssues.length})
        </h3>
      </div>
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-1.5">
        {criticalIssues.slice(0, 5).map((issue) => (
          <motion.button
            key={issue.uuid}
            variants={staggerItem}
            onClick={() => navigate(`/issues/${issue.uuid}`)}
            className="w-full flex items-center justify-between py-2 px-2.5 -mx-1 rounded-lg hover:bg-danger-50/50 transition-all duration-150 text-left group"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 truncate group-hover:text-danger-700 transition-colors">{issue.title}</p>
              <p className="text-xs text-gray-500">{issue.reporterName}</p>
            </div>
            <div className="flex items-center gap-2">
              <SeverityBadge severity={issue.severity} />
              <ArrowRight size={14} className="text-gray-300 group-hover:text-danger-400 group-hover:translate-x-0.5 transition-all" />
            </div>
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}
