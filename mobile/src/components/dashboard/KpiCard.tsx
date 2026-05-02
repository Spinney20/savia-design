import { View, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { Text } from '@/components/ui';
import { colors } from '@/theme';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: string;
  gradient?: [string, string];
  onPress?: () => void;
}

const COLOR_GRADIENTS: Record<string, [string, string]> = {
  [colors.primary.DEFAULT]: ['#104d78', '#2188de'],
  [colors.warning]: ['#d97706', '#fbbf24'],
  [colors.success]: ['#15803d', '#4ade80'],
  [colors.danger]: ['#dc2626', '#f87171'],
  [colors.info]: ['#2563eb', '#60a5fa'],
};

export function KpiCard({ title, value, subtitle, icon: Icon, color = colors.primary.DEFAULT, gradient, onPress }: KpiCardProps) {
  const gradientColors = gradient ?? COLOR_GRADIENTS[color] ?? [color, color];

  const Wrapper = onPress ? Pressable : View;

  return (
    <Wrapper
      onPress={onPress}
      className="flex-1 min-w-[140px] rounded-2xl overflow-hidden"
      style={{
        shadowColor: gradientColors[0],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 4,
      }}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="p-4"
      >
        {/* Watermark icon */}
        <View className="absolute -right-2 -top-2 opacity-10">
          <Icon size={56} color="#ffffff" strokeWidth={1} />
        </View>

        {/* Shine overlay */}
        <View className="absolute top-0 left-0 right-0 h-1/2 bg-white opacity-[0.08] rounded-t-2xl" />

        <View className="relative">
          <View
            className="w-8 h-8 rounded-lg items-center justify-center mb-2"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
          >
            <Icon size={16} color="#ffffff" />
          </View>
          <Text variant="h2" className="text-white font-bold">{value}</Text>
          <Text variant="caption" className="text-white opacity-70 mt-0.5">{title}</Text>
          {subtitle && <Text variant="caption" className="text-white opacity-60">{subtitle}</Text>}
        </View>
      </LinearGradient>
    </Wrapper>
  );
}
