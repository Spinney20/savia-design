import { View } from 'react-native';
import { format } from 'date-fns';
import { ro } from 'date-fns/locale';
import { Calendar, Tag } from 'lucide-react-native';
import type { IssueReportDto } from '@ssm/shared';
import { Card, Text, StatusBadge, SeverityBadge, PriorityBadge } from '@/components/ui';
import { colors } from '@/theme';

interface IssueCardProps {
  issue: IssueReportDto;
  onPress?: () => void;
}

export function IssueCard({ issue, onPress }: IssueCardProps) {
  const date = format(new Date(issue.createdAt), 'dd MMM yyyy', { locale: ro });

  return (
    <Card onPress={onPress}>
      {/* Status + Severity row */}
      <View className="flex-row items-center gap-2 mb-2.5">
        <StatusBadge status={issue.status} type="issue" />
        <SeverityBadge severity={issue.severity} />
        <PriorityBadge priority={issue.priority} />
        <View className="flex-1" />
        <Text variant="caption" muted>{issue.reporterName}</Text>
      </View>

      {/* Title */}
      <Text variant="h3" className="text-gray-900 mb-1 font-bold" numberOfLines={2}>
        {issue.title}
      </Text>

      {/* Description preview */}
      <Text variant="bodySmall" muted numberOfLines={2} className="mb-3 leading-relaxed">
        {issue.description}
      </Text>

      {/* Meta row */}
      <View className="flex-row items-center gap-4 pt-2.5 border-t border-gray-100">
        <View className="flex-row items-center gap-1.5">
          <Calendar size={13} color={colors.gray[400]} />
          <Text variant="caption" muted>{date}</Text>
        </View>
        {issue.categoryName && (
          <View className="flex-row items-center gap-1.5">
            <Tag size={13} color={colors.gray[400]} />
            <Text variant="caption" muted>{issue.categoryName}</Text>
          </View>
        )}
      </View>
    </Card>
  );
}
