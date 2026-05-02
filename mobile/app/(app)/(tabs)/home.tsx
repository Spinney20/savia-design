import { useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import type { Role } from '@ssm/shared';
import { ROLE_LABELS_RO } from '@ssm/shared';
import { useAuthStore } from '@/stores/auth.store';
import { Text, SafeAreaView, Card, ProgressRing, SiteFilterBar } from '@/components/ui';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { useGetMe } from '@/hooks/use-auth';
import { useDashboardStats } from '@/hooks/use-dashboard';
import {
  ClipboardCheck,
  AlertTriangle,
  GraduationCap,
  Users,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  ChevronRight,
} from 'lucide-react-native';
import { colors } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  useGetMe();
  const [siteUuid, setSiteUuid] = useState<string | undefined>();
  const { data: stats } = useDashboardStats(siteUuid);

  const role = user?.user?.role as Role | undefined;
  const roleName = role ? ROLE_LABELS_RO[role] : '';
  const firstName = user?.user?.employee?.firstName ?? '';

  const complianceScore = stats?.complianceScore ?? 0;
  const complianceColor =
    complianceScore >= 80 ? colors.success : complianceScore >= 50 ? colors.warning : colors.danger;

  return (
    <SafeAreaView>
      <ScrollView className="flex-1" contentContainerClassName="pb-8">
        {/* Hero Header */}
        <View className="px-4 pt-6 pb-2">
          <Text variant="caption" className="text-gray-400 uppercase tracking-widest mb-1">
            Dashboard
          </Text>
          <Text variant="h1" className="text-gray-900">
            Bună ziua, <Text variant="h1" className="text-primary">{firstName}</Text>
          </Text>
          <View className="flex-row items-center gap-1.5 mt-1">
            <View className="w-1.5 h-1.5 rounded-full bg-success" />
            <Text variant="caption" className="text-gray-500">{roleName}</Text>
          </View>
        </View>

        {/* Site Filter */}
        <View className="px-4 mt-3 mb-5">
          <SiteFilterBar value={siteUuid} onChange={setSiteUuid} />
        </View>

        {/* KPI Cards */}
        <View className="px-4 flex-row flex-wrap gap-3 mb-6">
          <KpiCard
            title="Inspecții"
            value={stats?.totalInspections ?? 0}
            icon={ClipboardCheck}
            color={colors.primary.DEFAULT}
            onPress={() => router.push('/(app)/(tabs)/inspections' as any)}
          />
          <KpiCard
            title="Probleme deschise"
            value={stats?.openIssues ?? 0}
            icon={AlertTriangle}
            color={colors.warning}
            onPress={() => router.push('/(app)/(tabs)/issues' as any)}
          />
          <KpiCard
            title="Instructaje"
            value={stats?.totalTrainings ?? 0}
            icon={GraduationCap}
            color={colors.success}
            onPress={() => router.push('/(app)/(tabs)/trainings' as any)}
          />
          <KpiCard
            title="Angajați"
            value={stats?.totalEmployees ?? 0}
            icon={Users}
            color={colors.info}
            onPress={() => router.push('/(app)/(tabs)/employees' as any)}
          />
        </View>

        {/* Compliance Score */}
        <View className="px-4 mb-6">
          <Text variant="overline" muted className="mb-3">Conformitate</Text>
          <Card>
            <View className="flex-row items-center gap-4">
              <ProgressRing progress={complianceScore} size={80} color={complianceColor} />
              <View className="flex-1">
                <Text variant="h3" className="font-bold">Scor conformitate</Text>
                {stats ? (
                  <View className="flex-row items-center gap-1.5 mt-1.5">
                    {stats.complianceScoreTrend !== 0 ? (
                      <>
                        {stats.complianceScoreTrend > 0 ? (
                          <TrendingUp size={14} color={colors.success} />
                        ) : (
                          <TrendingDown size={14} color={colors.danger} />
                        )}
                        <Text variant="caption" className={stats.complianceScoreTrend > 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>
                          {stats.complianceScoreTrend > 0 ? '+' : ''}{stats.complianceScoreTrend.toFixed(1)}%
                        </Text>
                        <Text variant="caption" muted>față de luna trecută</Text>
                      </>
                    ) : (
                      <Text variant="caption" muted>Fără schimbări</Text>
                    )}
                  </View>
                ) : (
                  <Text variant="caption" muted className="mt-1">
                    Nu există date
                  </Text>
                )}
              </View>
            </View>
          </Card>
        </View>

        {/* Report Issue CTA */}
        <View className="px-4 mb-6">
          <Pressable onPress={() => router.push('/(app)/(tabs)/issues/create' as any)}>
            <LinearGradient
              colors={['#dc2626', '#ef4444']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="rounded-2xl p-4 flex-row items-center"
              style={{
                shadowColor: '#dc2626',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.2,
                shadowRadius: 12,
                elevation: 5,
              }}
            >
              <View className="w-10 h-10 rounded-xl items-center justify-center mr-3" style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}>
                <AlertCircle size={22} color="#ffffff" />
              </View>
              <View className="flex-1">
                <Text variant="body" className="text-white font-bold text-base">Raportează o problemă</Text>
                <Text variant="caption" className="text-white opacity-70">Adaugă o problemă nouă pe teren</Text>
              </View>
              <ChevronRight size={20} color="rgba(255,255,255,0.6)" />
            </LinearGradient>
          </Pressable>
        </View>

        {/* Overdue Issues */}
        {(stats?.overdueIssues ?? 0) > 0 && (
          <View className="px-4 mb-6">
            <View className="flex-row items-center gap-2 mb-3">
              <View className="w-2 h-2 rounded-full bg-danger" />
              <Text variant="overline" className="text-danger">
                Probleme întârziate ({stats!.overdueIssues})
              </Text>
            </View>
            <View className="gap-2">
              {stats!.overdueIssuesList.slice(0, 5).map((issue) => (
                <Pressable key={issue.uuid} onPress={() => router.push(`/(app)/modals/issue/${issue.uuid}` as any)}>
                  <Card className="flex-row items-center gap-3">
                    <LinearGradient
                      colors={['#dc2626', '#ef4444']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      className="rounded-xl p-2.5"
                    >
                      <Clock size={18} color={colors.white} />
                    </LinearGradient>
                    <View className="flex-1">
                      <Text variant="body" className="font-semibold text-gray-900" numberOfLines={1}>{issue.title}</Text>
                      <Text variant="caption" className="text-danger font-medium">
                        {issue.daysOverdue} {issue.daysOverdue === 1 ? 'zi' : 'zile'} întârziere
                      </Text>
                    </View>
                  </Card>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
