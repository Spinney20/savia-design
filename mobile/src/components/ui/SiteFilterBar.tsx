import { ScrollView, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from './Text';
import { useAuthStore } from '@/stores/auth.store';
import { colors } from '@/theme';

interface SiteFilterBarProps {
  value: string | undefined;
  onChange: (siteUuid: string | undefined) => void;
}

export function SiteFilterBar({ value, onChange }: SiteFilterBarProps) {
  const sites = useAuthStore((s) => s.user?.allocatedSites) ?? [];

  if (sites.length <= 1) return null;

  const chips = [{ uuid: undefined as string | undefined, name: 'Toate' }, ...sites];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6 }}
    >
      {chips.map((site) => {
        const active = value === site.uuid;
        return (
          <Pressable
            key={site.uuid ?? '__all'}
            onPress={() => onChange(site.uuid)}
            accessibilityRole="tab"
            accessibilityLabel={site.name}
            accessibilityState={{ selected: active }}
            style={{ borderRadius: 10, overflow: 'hidden' }}
          >
            {active ? (
              <LinearGradient
                colors={[colors.primary.DEFAULT, colors.primary[600]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 }}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#fff' }}>{site.name}</Text>
              </LinearGradient>
            ) : (
              <View style={{ paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.gray[100], borderRadius: 10 }}>
                <Text style={{ fontSize: 13, fontWeight: '500', color: colors.gray[600] }}>{site.name}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
