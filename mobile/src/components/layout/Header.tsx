import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { Text } from '@/components/ui';
import { SyncBadge } from './SyncBadge';
import { colors } from '@/theme';

interface HeaderProps {
  title: string;
  showNotifications?: boolean;
  unreadCount?: number;
}

export function Header({ title, showNotifications = true, unreadCount = 0 }: HeaderProps) {
  const router = useRouter();

  return (
    <View
      className="flex-row items-center justify-between px-4 py-3"
      style={{
        backgroundColor: 'rgba(249, 250, 251, 0.92)',
        borderBottomWidth: 0.5,
        borderBottomColor: colors.gray[200],
      }}
    >
      <Text variant="h3" className="text-gray-900 font-bold">{title}</Text>
      <View className="flex-row items-center gap-3">
        <SyncBadge />
        {showNotifications && (
          <Pressable
            onPress={() => router.push('/(app)/(tabs)/notifications')}
            className="relative w-10 h-10 rounded-xl bg-gray-100 items-center justify-center"
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={`Notificări${unreadCount > 0 ? `, ${unreadCount} necitite` : ''}`}
          >
            <Bell size={20} color={colors.gray[600]} />
            {unreadCount > 0 && (
              <View className="absolute -top-0.5 -right-0.5 bg-danger min-w-[18px] h-[18px] rounded-full items-center justify-center px-1">
                <Text style={{ fontSize: 10, fontWeight: '700', color: '#fff' }}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}
