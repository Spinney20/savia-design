import { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Text } from './Text';
import { colors } from '@/theme';

interface SpinnerProps {
  size?: number;
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function Spinner({ size = 32, message, fullScreen = false, className = '' }: SpinnerProps) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1000, easing: Easing.linear }),
      -1,
      false,
    );
  }, [rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const strokeWidth = size > 28 ? 3 : 2.5;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;

  const content = (
    <View className={`items-center justify-center gap-3 ${className}`}>
      <Animated.View style={[animatedStyle, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <LinearGradient id="spinner-grad" x1="0" y1="0" x2="1" y2="0.5">
              <Stop offset="0" stopColor={colors.primary.DEFAULT} />
              <Stop offset="1" stopColor={colors.primary[400]} />
            </LinearGradient>
          </Defs>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.gray[200]}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="url(#spinner-grad)"
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * 0.7}
          />
        </Svg>
      </Animated.View>
      {message && <Text variant="bodySmall" muted className="font-medium">{message}</Text>}
    </View>
  );

  if (fullScreen) {
    return <View className="flex-1 items-center justify-center">{content}</View>;
  }

  return content;
}
