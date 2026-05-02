import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertCircle } from 'lucide-react-native';
import { Text } from './Text';
import { Button } from './Button';
import { colors } from '@/theme';

interface ErrorStateProps {
  title?: string;
  description?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title,
  description,
  message = 'A apărut o eroare. Vă rugăm încercați din nou.',
  onRetry,
  className = '',
}: ErrorStateProps) {
  const displayMessage = description ?? message;

  return (
    <View className={`flex-1 items-center justify-center px-8 py-20 ${className}`} accessibilityRole="alert">
      <View className="w-16 h-16 rounded-2xl items-center justify-center overflow-hidden mb-5">
        <LinearGradient
          colors={['#fee2e2', '#fef2f2']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <AlertCircle size={28} color={colors.danger} strokeWidth={1.5} />
      </View>
      {title && <Text variant="h3" className="text-center text-gray-900 font-bold mb-1">{title}</Text>}
      <Text variant="bodySmall" className="text-center text-gray-500 mb-6 leading-relaxed" style={{ maxWidth: 280 }}>
        {displayMessage}
      </Text>
      {onRetry && (
        <Button variant="outline" size="md" onPress={onRetry}>Reîncearcă</Button>
      )}
    </View>
  );
}
