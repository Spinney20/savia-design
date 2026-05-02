import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { Inbox } from 'lucide-react-native';
import { Text } from './Text';
import { Button } from './Button';
import { colors } from '@/theme';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <View className={`flex-1 items-center justify-center px-8 py-20 ${className}`}>
      <View className="relative mb-5">
        <View className="w-16 h-16 rounded-2xl items-center justify-center overflow-hidden">
          <LinearGradient
            colors={[colors.primary[50], colors.gray[100]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <Icon size={28} color={colors.gray[400]} strokeWidth={1.5} />
        </View>
      </View>
      <Text variant="h3" className="text-center text-gray-900 mb-1 font-bold">{title}</Text>
      {description && (
        <Text variant="bodySmall" className="text-center text-gray-500 mb-6 leading-relaxed" style={{ maxWidth: 280 }}>
          {description}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" size="md" onPress={onAction}>{actionLabel}</Button>
      )}
    </View>
  );
}
