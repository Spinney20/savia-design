import { useState } from 'react';
import { ClipboardCheck, AlertTriangle, GraduationCap, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { useAuthStore } from '@/stores';
import { useDashboardStats } from '@/hooks/use-dashboard';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { SiteFilter } from '@/components/dashboard/SiteFilter';
import { ComplianceScoreCard } from '@/components/dashboard/ComplianceScoreCard';
import { OverdueIssuesPanel } from '@/components/dashboard/OverdueIssuesPanel';
import { InspectionChart } from '@/components/dashboard/InspectionChart';
import { IssuesByCategory } from '@/components/dashboard/IssuesByCategory';
import { ResolutionTrend } from '@/components/dashboard/ResolutionTrend';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { AlertsPanel } from '@/components/dashboard/AlertsPanel';
import { Spinner, ErrorState, WidgetErrorBoundary } from '@/components/ui';

export default function DashboardPage() {
  const [siteUuid, setSiteUuid] = useState<string | undefined>();
  const { data: stats, isLoading, isError, refetch } = useDashboardStats(siteUuid);
  const user = useAuthStore((s) => s.user);
  const firstName = user?.user?.employee?.firstName ?? '';

  if (isLoading) return <div className="flex items-center justify-center h-96"><Spinner message="Se încarcă dashboard..." /></div>;
  if (isError) return <ErrorState onRetry={refetch} className="mt-16" />;
  if (!stats) return null;

  const criticalIssues = stats.allIssues.filter(
    (i) => i.severity === 'CRITICAL' && !['RESOLVED', 'VERIFIED', 'CLOSED'].includes(i.status),
  );

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="p-6"
    >
      {/* Greeting */}
      <motion.div variants={staggerItem} className="mb-6">
        <p className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">Dashboard</p>
        <h1 className="text-2xl font-bold tracking-tight font-display">
          Bună ziua, <span className="text-gradient">{firstName}</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">Iată o prezentare generală a activității tale.</p>
        <div className="mt-4">
          <SiteFilter value={siteUuid} onChange={setSiteUuid} />
        </div>
      </motion.div>

      {/* KPI Cards — each wrapped individually so stagger propagates through */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <StatsCard label="Inspecții" value={stats.totalInspections} icon={ClipboardCheck} gradient="gradient-blue" href="/inspections" />
        <StatsCard label="Probleme deschise" value={stats.openIssues} icon={AlertTriangle} gradient="gradient-amber" href="/issues" />
        <StatsCard label="Instructaje" value={stats.totalTrainings} icon={GraduationCap} gradient="gradient-emerald" href="/trainings" />
        <StatsCard label="Angajați" value={stats.totalEmployees} icon={Users} gradient="gradient-info" href="/employees" />
        <ComplianceScoreCard score={stats.complianceScore} trend={stats.complianceScoreTrend} />
      </div>

      {/* Charts — motion.div grids for stagger propagation, inner wrappers bridge WidgetErrorBoundary */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <WidgetErrorBoundary>
          <InspectionChart inspections={stats.allInspections} />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary>
          <IssuesByCategory issues={stats.allIssues} />
        </WidgetErrorBoundary>
      </motion.div>

      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <WidgetErrorBoundary>
          <ResolutionTrend issues={stats.allIssues} />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary>
          <AlertsPanel criticalIssues={criticalIssues} />
        </WidgetErrorBoundary>
      </motion.div>

      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <WidgetErrorBoundary>
          <OverdueIssuesPanel overdueCount={stats.overdueIssues} issues={stats.overdueIssuesList} />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary>
          <RecentActivity
            inspections={stats.recentInspections}
            issues={stats.recentIssues}
          />
        </WidgetErrorBoundary>
      </motion.div>
    </motion.div>
  );
}
