import { useState, useCallback } from 'react';
import { View, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { AlertTriangle } from 'lucide-react-native';
import type { IssueReportDto } from '@ssm/shared';
import { useInfiniteIssues } from '@/hooks/use-issues';
import { IssueCard } from '@/components/issues/IssueCard';
import { Text, SearchInput, FAB, EmptyState, Spinner, SkeletonList, ErrorState, SiteFilterBar } from '@/components/ui';
import { colors } from '@/theme';

const ItemSeparator = () => <View className="h-3" />;

export default function IssuesListScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [siteUuid, setSiteUuid] = useState<string | undefined>();

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteIssues({
    limit: 20,
    search: search || undefined,
    siteUuid,
  });

  const issues = data?.pages.flatMap((p) => p.data) ?? [];
  const totalCount = data?.pages[0]?.meta?.total;

  const handlePress = useCallback(
    (issue: IssueReportDto) => {
      router.push(`/(app)/(tabs)/issues/${issue.uuid}`);
    },
    [router],
  );

  const renderItem = useCallback(
    ({ item }: { item: IssueReportDto }) => (
      <IssueCard issue={item} onPress={() => handlePress(item)} />
    ),
    [handlePress],
  );

  if (isLoading) {
    return (
      <View className="flex-1 bg-gray-50">
        <View className="px-4 pt-4 pb-2">
          <SearchInput value={search} onChangeText={setSearch} placeholder="Caută probleme..." />
        </View>
        <View className="px-4 mb-2">
          <SiteFilterBar value={siteUuid} onChange={setSiteUuid} />
        </View>
        <SkeletonList count={5} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 bg-gray-50">
        <ErrorState
          title="Eroare la încărcare"
          description="Nu am putut încărca problemele. Încercați din nou."
          onRetry={refetch}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-4 pt-4 pb-2">
        <SearchInput value={search} onChangeText={setSearch} placeholder="Caută probleme..." />
      </View>
      <View className="px-4 mb-2">
        <SiteFilterBar value={siteUuid} onChange={setSiteUuid} />
      </View>

      {issues.length === 0 && !search ? (
        <EmptyState
          title="Nicio problemă"
          description="Nu aveți probleme raportate. Raportați prima problemă."
          icon={AlertTriangle}
          actionLabel="Raportează"
          onAction={() => router.push('/(app)/(tabs)/issues/create')}
        />
      ) : issues.length === 0 && search ? (
        <EmptyState
          title="Niciun rezultat"
          description={`Nu am găsit probleme pentru "${search}".`}
          icon={AlertTriangle}
        />
      ) : (
        <FlatList
          data={issues}
          keyExtractor={(item) => item.uuid}
          renderItem={renderItem}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 100 }}
          ListHeaderComponent={
            totalCount !== undefined ? (
              <View className="flex-row items-center justify-between mb-3 mt-1">
                <Text variant="caption" className="text-gray-400 uppercase tracking-widest font-semibold">
                  Probleme
                </Text>
                <Text variant="caption" className="text-gray-400 font-medium">{totalCount} total</Text>
              </View>
            ) : null
          }
          ItemSeparatorComponent={ItemSeparator}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isFetchingNextPage}
              onRefresh={refetch}
              tintColor={colors.primary.DEFAULT}
              colors={[colors.primary.DEFAULT]}
            />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isFetchingNextPage ? <Spinner size={24} className="py-4" /> : null}
        />
      )}

      <FAB onPress={() => router.push('/(app)/(tabs)/issues/create')} />
    </View>
  );
}
