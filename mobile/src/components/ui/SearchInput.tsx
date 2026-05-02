import { useCallback, useEffect, useRef, useState } from 'react';
import { View, TextInput, Pressable } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { colors } from '@/theme';

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'Caută...',
  debounceMs = 300,
  className = '',
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [focused, setFocused] = useState(false);
  const onChangeRef = useRef(onChangeText);
  onChangeRef.current = onChangeText;

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChangeRef.current(localValue);
      }
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [localValue, debounceMs, value]);

  const handleClear = useCallback(() => {
    setLocalValue('');
    onChangeRef.current('');
  }, []);

  return (
    <View
      className={`flex-row items-center rounded-xl px-4 ${className}`}
      style={{
        backgroundColor: focused ? colors.white : colors.gray[100],
        borderWidth: 1,
        borderColor: focused ? colors.primary[200] : 'transparent',
      }}
    >
      <Search size={18} color={focused ? colors.primary.DEFAULT : colors.gray[400]} />
      <TextInput
        className="flex-1 py-3 px-3 text-sm text-gray-900"
        placeholder={placeholder}
        placeholderTextColor={colors.gray[400]}
        value={localValue}
        onChangeText={setLocalValue}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel={placeholder}
      />
      {localValue.length > 0 && (
        <Pressable
          onPress={handleClear}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Șterge căutarea"
          className="w-7 h-7 rounded-full bg-gray-200 items-center justify-center"
        >
          <X size={14} color={colors.gray[500]} />
        </Pressable>
      )}
    </View>
  );
}
