import { Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Plus } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { colors } from '@/theme';

interface FABProps {
  onPress: () => void;
  icon?: LucideIcon;
  className?: string;
}

export function FAB({ onPress, icon: Icon = Plus, className = '' }: FABProps) {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      className={`absolute bottom-6 right-6 w-14 h-14 rounded-full overflow-hidden ${className}`}
      style={({ pressed }) => ({
        opacity: pressed ? 0.9 : 1,
        transform: [{ scale: pressed ? 0.95 : 1 }],
        elevation: 8,
        shadowColor: colors.primary.DEFAULT,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      })}
      accessibilityRole="button"
      accessibilityLabel="Creează"
    >
      <LinearGradient
        colors={[colors.primary[500], colors.primary.DEFAULT]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="flex-1 items-center justify-center"
      >
        <Icon size={24} color={colors.white} strokeWidth={2.5} />
      </LinearGradient>
    </Pressable>
  );
}
