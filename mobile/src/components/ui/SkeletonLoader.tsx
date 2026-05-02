import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

interface SkeletonLoaderProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  delay?: number;
  className?: string;
}

export function SkeletonLoader({ width, height = 16, borderRadius = 8, delay = 0, className = '' }: SkeletonLoaderProps) {
  const opacity = useSharedValue(0.25);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(0.6, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, [opacity, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      className={`bg-gray-200 ${className}`}
      style={[
        animatedStyle,
        { width: width ?? '100%', height, borderRadius },
      ]}
    />
  );
}

/** Pre-composed skeleton for a list card */
export function SkeletonCard({ index = 0 }: { index?: number }) {
  const baseDelay = index * 80;
  return (
    <View
      className="bg-white rounded-2xl p-4 gap-3"
      style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 }}
    >
      <View className="flex-row items-center gap-2 mb-1">
        <SkeletonLoader width={64} height={22} borderRadius={11} delay={baseDelay} />
        <SkeletonLoader width={56} height={22} borderRadius={11} delay={baseDelay + 40} />
      </View>
      <SkeletonLoader height={16} width="85%" delay={baseDelay + 80} />
      <SkeletonLoader height={14} width="60%" delay={baseDelay + 120} />
      <View className="flex-row items-center gap-3 pt-2 mt-1 border-t border-gray-100">
        <SkeletonLoader width={80} height={12} delay={baseDelay + 160} />
        <SkeletonLoader width={60} height={12} delay={baseDelay + 200} />
      </View>
    </View>
  );
}

/** Pre-composed skeleton for list screens */
export function SkeletonList({ count = 5 }: { count?: number }) {
  return (
    <View className="gap-3 px-4 pt-4">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} index={i} />
      ))}
    </View>
  );
}
