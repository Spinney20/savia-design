import { Badge } from './Badge';

const PRIORITY_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  URGENT: { label: 'Urgent', color: 'text-danger-600', bgColor: 'bg-danger-50' },
  HIGH: { label: 'Ridicată', color: 'text-orange-600', bgColor: 'bg-orange-50' },
  NORMAL: { label: 'Normală', color: 'text-primary-600', bgColor: 'bg-primary-50' },
  LOW: { label: 'Scăzută', color: 'text-gray-600', bgColor: 'bg-gray-100' },
};

interface PriorityBadgeProps {
  priority: string;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = PRIORITY_CONFIG[priority] ?? { label: priority, color: 'text-gray-600', bgColor: 'bg-gray-100' };
  return <Badge label={config.label} color={config.color} bgColor={config.bgColor} className={className} />;
}
