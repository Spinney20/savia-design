import { View, Pressable } from 'react-native';
import { Text } from '@/components/ui';
import { colors } from '@/theme';

const PRIORITY_OPTIONS = [
  { value: 'URGENT', label: 'Urgent', color: colors.danger },
  { value: 'HIGH', label: 'Ridicată', color: colors.warning },
  { value: 'NORMAL', label: 'Normală', color: colors.primary.DEFAULT },
  { value: 'LOW', label: 'Scăzută', color: colors.gray[500] },
] as const;

interface PriorityPickerProps {
  value?: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
}

export function PriorityPicker({ value, onChange, label, error }: PriorityPickerProps) {
  return (
    <View className="gap-1.5">
      {label && <Text variant="bodySmall" className="text-gray-700 font-medium">{label}</Text>}
      <View className="flex-row gap-2">
        {PRIORITY_OPTIONS.map((opt) => {
          const isSelected = value === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              className={`flex-1 py-2.5 rounded-xl items-center border-2 ${
                isSelected ? 'border-current' : 'border-transparent bg-gray-100'
              }`}
              style={isSelected ? { backgroundColor: opt.color + '15', borderColor: opt.color } : undefined}
              accessibilityRole="button"
              accessibilityLabel={`Prioritate: ${opt.label}`}
              accessibilityState={{ selected: isSelected }}
            >
              <View
                className="w-3 h-3 rounded-full mb-1"
                style={{ backgroundColor: opt.color }}
              />
              <Text variant="caption" className={isSelected ? 'font-semibold' : ''} style={isSelected ? { color: opt.color } : undefined}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error && <Text variant="caption" className="text-danger ml-1">{error}</Text>}
    </View>
  );
}
