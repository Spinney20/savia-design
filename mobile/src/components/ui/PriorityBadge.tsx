import type { IssuePriority } from '@ssm/shared';
import { Badge } from './Badge';

const priorityConfig: Record<string, { bg: string; text: string; label: string }> = {
  URGENT: { bg: 'bg-danger-50', text: 'text-danger-600', label: 'Urgent' },
  HIGH: { bg: 'bg-orange-50', text: 'text-orange-600', label: 'Ridicată' },
  NORMAL: { bg: 'bg-primary-50', text: 'text-primary', label: 'Normală' },
  LOW: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Scăzută' },
};

interface PriorityBadgeProps {
  priority: IssuePriority | string;
  className?: string;
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const config = priorityConfig[priority] ?? priorityConfig.NORMAL!;
  return (
    <Badge
      label={config.label}
      bgColor={config.bg}
      color={config.text}
      className={className}
    />
  );
}
