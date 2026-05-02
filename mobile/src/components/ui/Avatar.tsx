import { View, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { colors } from '@/theme';

interface AvatarProps {
  uri?: string | null;
  name: string;
  size?: number;
  className?: string;
}

const GRADIENT_PAIRS: [string, string][] = [
  [colors.primary.DEFAULT, colors.primary[400]],
  ['#7c3aed', '#a78bfa'],
  ['#0d9488', '#5eead4'],
  ['#d97706', '#fbbf24'],
  [colors.info, '#93c5fd'],
  ['#db2777', '#f9a8d4'],
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0]![0]}${parts[1]![0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function hashIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash) % GRADIENT_PAIRS.length;
}

export function Avatar({ uri, name, size = 40, className = '' }: AvatarProps) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        className={`rounded-full ${className}`}
        style={{ width: size, height: size }}
        accessibilityLabel={name}
      />
    );
  }

  const gradientColors = GRADIENT_PAIRS[hashIndex(name)]!;
  const fontSize = size < 28 ? 10 : size < 40 ? 12 : 14;

  return (
    <View
      className={`rounded-full overflow-hidden ${className}`}
      style={{ width: size, height: size }}
      accessibilityLabel={name}
      accessibilityRole="image"
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="flex-1 items-center justify-center"
      >
        <Text style={{ fontSize, fontWeight: '700', color: '#fff', letterSpacing: 0.5 }}>
          {getInitials(name)}
        </Text>
      </LinearGradient>
    </View>
  );
}
