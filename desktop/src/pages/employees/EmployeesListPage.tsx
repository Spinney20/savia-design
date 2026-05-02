import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { EmployeeDto } from '@ssm/shared';
import { useEmployees } from '@/hooks/use-employees';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Badge, StatusBadge, Avatar, SearchInput, EmptyState, ErrorState, Spinner } from '@/components/ui';
import { Plus, Users, ChevronDown, Briefcase, Mail } from 'lucide-react';
import { usePermission } from '@/lib/permissions';
import { motion, AnimatePresence } from 'framer-motion';

export default function EmployeesListPage() {
  const navigate = useNavigate();
  const canCreate = usePermission('employees', 'create');
  const { data, isLoading, isError, refetch } = useEmployees({ limit: 200 });
  const [search, setSearch] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  const allEmployees = data?.data ?? [];

  const filtered = useMemo(() => {
    if (!search) return allEmployees;
    const q = search.toLowerCase();
    return allEmployees.filter(
      (emp) =>
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(q) ||
        (emp.jobTitle?.toLowerCase().includes(q) ?? false) ||
        (emp.email?.toLowerCase().includes(q) ?? false),
    );
  }, [allEmployees, search]);

  // Group employees by agency
  const grouped = useMemo(() => {
    const map = new Map<string, EmployeeDto[]>();
    for (const emp of filtered) {
      const groupKey = emp.agencyName ?? '__NEATRIBUIT__';
      const existing = map.get(groupKey) ?? [];
      existing.push(emp);
      map.set(groupKey, existing);
    }
    // Sort: named groups alphabetically, "Neatribuit" last
    return [...map.entries()].sort(([a], [b]) => {
      if (a === '__NEATRIBUIT__') return 1;
      if (b === '__NEATRIBUIT__') return -1;
      return a.localeCompare(b, 'ro');
    });
  }, [filtered]);

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (isError) return <ErrorState onRetry={refetch} className="mt-16" />;

  return (
    <div className="p-6">
      <PageHeader
        title="Angajați"
        badge={allEmployees.length || undefined}
        actions={
          canCreate ? (
            <Button icon={Plus} onClick={() => navigate('/employees/create')}>
              Angajat nou
            </Button>
          ) : undefined
        }
        className="mb-6"
      />

      <div className="mb-5">
        <SearchInput value={search} onChange={setSearch} placeholder="Caută angajați..." className="max-w-sm" />
      </div>

      {isLoading ? (
        <Spinner message="Se încarcă..." className="mt-16" />
      ) : filtered.length === 0 && !search ? (
        <EmptyState
          title="Niciun angajat"
          description="Nu există angajați înregistrați."
          icon={Users}
          actionLabel={canCreate ? 'Adaugă angajat' : undefined}
          onAction={canCreate ? () => navigate('/employees/create') : undefined}
        />
      ) : filtered.length === 0 && search ? (
        <EmptyState
          title="Niciun rezultat"
          description={`Nu am găsit angajați pentru "${search}".`}
          icon={Users}
        />
      ) : (
        <div className="space-y-4">
          {grouped.map(([groupKey, employees]) => {
            const isExpanded = expandedGroups.has(groupKey);
            const groupLabel = groupKey === '__NEATRIBUIT__' ? 'Neatribuiți' : groupKey;

            return (
              <div key={groupKey}>
                <button
                  type="button"
                  onClick={() => toggleGroup(groupKey)}
                  className="w-full flex items-center gap-3 px-1 py-2 group"
                >
                  <ChevronDown
                    size={18}
                    className={`text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                  />
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    {groupLabel}
                  </h3>
                  <Badge
                    label={String(employees.length)}
                    bgColor="bg-gray-100 dark:bg-gray-800"
                    color="text-gray-600 dark:text-gray-400"
                  />
                  <div className="flex-1" />
                  <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isExpanded ? 'Ascunde' : 'Arată'}
                  </span>
                </button>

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
                        {employees.map((emp) => (
                          <Card key={emp.uuid} onClick={() => navigate(`/employees/${emp.uuid}`)}>
                            <div className="flex items-center gap-3">
                              <Avatar name={`${emp.firstName} ${emp.lastName}`} size={40} />
                              <div className="flex-1 min-w-0">
                                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                  {emp.lastName} {emp.firstName}
                                </span>
                                <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-500">
                                  {emp.jobTitle && (
                                    <span className="flex items-center gap-1">
                                      <Briefcase size={12} />
                                      {emp.jobTitle}
                                    </span>
                                  )}
                                  {emp.email && (
                                    <span className="flex items-center gap-1">
                                      <Mail size={12} />
                                      {emp.email}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <StatusBadge status={emp.status} type="employee" />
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
