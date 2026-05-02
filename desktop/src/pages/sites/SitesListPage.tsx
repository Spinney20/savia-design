import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SiteDto } from '@ssm/shared';
import { useSites } from '@/hooks/use-sites';
import { usePermission } from '@/lib/permissions';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Badge, StatusBadge, SearchInput, EmptyState, ErrorState, Spinner } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { Plus, Building2, ChevronDown, MapPin, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SITE_TYPE_LABELS: Record<string, string> = {
  SANTIER: 'Șantiere',
  BIROU: 'Birouri',
};

const SITE_TYPE_LABEL_SINGULAR: Record<string, string> = {
  SANTIER: 'Șantier',
  BIROU: 'Birou',
};

const SITE_TYPE_ORDER: Record<string, number> = {
  SANTIER: 0,
  BIROU: 1,
};

export default function SitesListPage() {
  const navigate = useNavigate();
  const canCreate = usePermission('sites', 'create');
  const { data, isLoading, isError, refetch } = useSites({ limit: 200 });
  const [search, setSearch] = useState('');
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());

  const allSites = data?.data ?? [];

  const filtered = useMemo(() => {
    if (!search) return allSites;
    const q = search.toLowerCase();
    return allSites.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.code?.toLowerCase().includes(q) ?? false) ||
        (s.city?.toLowerCase().includes(q) ?? false),
    );
  }, [allSites, search]);

  // Group by type
  const grouped = useMemo(() => {
    const map = new Map<string, SiteDto[]>();
    for (const site of filtered) {
      const existing = map.get(site.type) ?? [];
      existing.push(site);
      map.set(site.type, existing);
    }
    // Sort groups by predefined order, unknown types go last
    return [...map.entries()].sort(
      ([a], [b]) => (SITE_TYPE_ORDER[a] ?? 99) - (SITE_TYPE_ORDER[b] ?? 99),
    );
  }, [filtered]);

  const toggleType = (type: string) => {
    setExpandedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  if (isError) return <ErrorState onRetry={refetch} className="mt-16" />;

  return (
    <div className="p-6">
      <PageHeader
        title="Puncte de lucru"
        badge={allSites.length || undefined}
        actions={
          canCreate ? (
            <Button icon={Plus} onClick={() => navigate('/sites/create')}>
              Punct de lucru nou
            </Button>
          ) : undefined
        }
        className="mb-6"
      />

      <div className="mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Caută puncte de lucru..." className="max-w-sm" />
      </div>

      {isLoading ? (
        <Spinner message="Se încarcă..." className="mt-16" />
      ) : filtered.length === 0 && !search ? (
        <EmptyState
          title="Niciun punct de lucru"
          description="Nu există puncte de lucru înregistrate."
          icon={Building2}
          actionLabel={canCreate ? 'Adaugă punct de lucru' : undefined}
          onAction={canCreate ? () => navigate('/sites/create') : undefined}
        />
      ) : filtered.length === 0 && search ? (
        <EmptyState
          title="Niciun rezultat"
          description={`Nu am găsit puncte de lucru pentru "${search}".`}
          icon={Building2}
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([type, sites]) => {
            const isExpanded = expandedTypes.has(type);
            const typeLabel = SITE_TYPE_LABELS[type] ?? type;
            const typeLabelSingular = SITE_TYPE_LABEL_SINGULAR[type] ?? type;

            return (
              <div key={type}>
                {/* Group header — collapsible */}
                <button
                  type="button"
                  onClick={() => toggleType(type)}
                  className="w-full flex items-center gap-3 px-1 py-2 group"
                >
                  <ChevronDown
                    size={18}
                    className={`text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                  />
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    {typeLabel}
                  </h3>
                  <Badge
                    label={String(sites.length)}
                    bgColor="bg-gray-100 dark:bg-gray-800"
                    color="text-gray-600 dark:text-gray-400"
                  />
                  <div className="flex-1" />
                  <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isExpanded ? 'Ascunde' : 'Arată'}
                  </span>
                </button>

                {/* Group items */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-2 pt-1 pb-2">
                        {sites.map((site) => (
                          <Card key={site.uuid} onClick={() => navigate(`/sites/${site.uuid}`)}>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{site.name}</span>
                                  {site.code && (
                                    <span className="text-xs text-gray-400 font-mono">{site.code}</span>
                                  )}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                  {site.city && (
                                    <span className="flex items-center gap-1">
                                      <MapPin size={12} />
                                      {site.city}{site.county ? `, ${site.county}` : ''}
                                    </span>
                                  )}
                                  {site.startDate && (
                                    <span className="flex items-center gap-1">
                                      <Calendar size={12} />
                                      {formatDate(site.startDate)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <StatusBadge status={site.status} type="site" />
                            </div>
                          </Card>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
