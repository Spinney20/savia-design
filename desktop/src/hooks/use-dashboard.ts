import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useDashboardStats(siteUuid?: string) {
  return useQuery({
    queryKey: ['dashboard', 'stats', siteUuid],
    queryFn: async () => {
      const [stats, inspections, issues, sites] = await Promise.all([
        api.dashboard.getStats(siteUuid),
        api.inspections.list({ page: 1, limit: 100, ...(siteUuid ? { siteUuid } : {}) }),
        api.issues.list({ page: 1, limit: 100, ...(siteUuid ? { siteUuid } : {}) }),
        api.sites.list({ limit: 200 }),
      ]);

      const activeSites = sites.data.filter((s) => s.status === 'ACTIVE');
      const santiere = activeSites.filter((s) => s.type === 'SANTIER').length;
      const birouri = activeSites.filter((s) => s.type === 'BIROU').length;
      const altePuncte = activeSites.filter((s) => s.type !== 'SANTIER' && s.type !== 'BIROU').length;

      return {
        totalInspections: stats.totalInspections,
        totalTrainings: stats.totalTrainings,
        openIssues: stats.openIssues,
        criticalIssues: stats.criticalIssues,
        totalEmployees: stats.totalEmployees,
        totalSites: activeSites.length,
        santiere,
        birouri,
        altePuncte,
        complianceScore: stats.complianceScore,
        complianceScoreTrend: stats.complianceScoreTrend,
        overdueIssues: stats.overdueIssues,
        overdueIssuesList: stats.overdueIssuesList,
        recentInspections: inspections.data.slice(0, 5),
        recentIssues: issues.data.slice(0, 5),
        allIssues: issues.data,
        allInspections: inspections.data,
      };
    },
    staleTime: 60_000,
  });
}
