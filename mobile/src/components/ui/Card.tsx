import { View, Pressable, type ViewProps, type PressableProps } from 'react-native';

interface CardProps extends ViewProps {
  onPress?: PressableProps['onPress'];
  padded?: boolean;
}

const shadowStyle = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.05,
  shadowRadius: 8,
  elevation: 2,
};

export function Card({ onPress, padded = true, className = '', children, ...props }: CardProps) {
  const base = `bg-white rounded-2xl ${padded ? 'p-4' : ''} ${className}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        className={base}
        style={({ pressed }) => [
          shadowStyle,
          { opacity: pressed ? 0.97 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] },
        ]}
        accessibilityRole="button"
        {...props}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View className={base} style={shadowStyle} {...props}>
      {children}
    </View>
  );
}
