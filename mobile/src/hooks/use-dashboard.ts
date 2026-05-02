import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/** Fetch dashboard KPI data via dedicated stats endpoint */
export function useDashboardStats(siteUuid?: string) {
  return useQuery({
    queryKey: ['dashboard', 'stats', siteUuid],
    queryFn: () => api.dashboard.getStats(siteUuid),
    staleTime: 60_000, // 1 min
  });
}
