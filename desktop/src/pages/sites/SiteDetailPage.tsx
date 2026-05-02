import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Pencil, Trash2, Briefcase, UserPlus, UserMinus, Search } from 'lucide-react';
import { useSite, useSiteStats, useSiteEmployees, useDeleteSite } from '@/hooks/use-sites';
import { useEmployees, useRemoveSite as useRemoveEmployeeSite } from '@/hooks/use-employees';
import { usePermission } from '@/lib/permissions';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Tabs, StatusBadge, Badge, Button, Modal, Input, Spinner, ErrorState, ConfirmDialog, Avatar } from '@/components/ui';
import { formatDate } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import type { EmployeeDto } from '@ssm/shared';

export default function SiteDetailPage() {
  const { uuid } = useParams<{ uuid: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: site, isLoading, isError, refetch } = useSite(uuid!);
  const { data: stats } = useSiteStats(uuid!);
  const { data: siteEmployees } = useSiteEmployees(uuid!);
  const deleteSite = useDeleteSite();
  const canManage = usePermission('sites', 'update');

  const [tab, setTab] = useState('details');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [unassignTarget, setUnassignTarget] = useState<{ employeeUuid: string; name: string } | null>(null);

  if (isLoading) return <div className="flex items-center justify-center h-96"><Spinner message="Se încarcă..." /></div>;
  if (isError || !site) return <ErrorState onRetry={refetch} className="mt-16" />;

  const tabs = [
    { id: 'details', label: 'Detalii' },
    { id: 'employees', label: `Angajați (${stats?.employeeCount ?? 0})` },
  ];

  return (
    <div className="p-6">
      <PageHeader
        title={site.name}
        subtitle={site.code ?? undefined}
        actions={
          canManage ? (
            <div className="flex items-center gap-2">
              <Button icon={Pencil} variant="secondary" onClick={() => navigate(`/sites/${uuid}/edit`)}>
                Editează
              </Button>
              <Button icon={Trash2} variant="ghost" onClick={() => setDeleteOpen(true)} />
            </div>
          ) : undefined
        }
        className="mb-2"
      />

      <div className="flex items-center gap-2 mb-6">
        <Badge label={site.type === 'SANTIER' ? 'Șantier' : site.type === 'BIROU' ? 'Birou' : site.type} bgColor="bg-primary-50 dark:bg-primary-950" color="text-primary dark:text-primary-300" />
        <StatusBadge status={site.status} type="site" />
        {site.city && (
          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
            <MapPin size={14} />
            {site.city}{site.county ? `, ${site.county}` : ''}
          </span>
        )}
      </div>

      <Tabs tabs={tabs} activeTab={tab} onChange={setTab} className="mb-6" />

      {tab === 'details' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            {site.description && (
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 whitespace-pre-wrap">{site.description}</p>
            )}
            {site.address && (
              <div className="flex items-start gap-2 mb-3">
                <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
                <p className="text-sm text-gray-700 dark:text-gray-300">{site.address}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Data început</p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{site.startDate ? formatDate(site.startDate) : '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-0.5">Sfârșit estimat</p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{site.estimatedEnd ? formatDate(site.estimatedEnd) : '—'}</p>
              </div>
              {site.actualEnd && (
                <div>
                  <p className="text-xs text-gray-500 mb-0.5">Sfârșit efectiv</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{formatDate(site.actualEnd)}</p>
                </div>
              )}
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Statistici</h4>
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Angajați</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{stats?.employeeCount ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Inspecții</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{stats?.inspectionCount ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Probleme</span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{stats?.issueCount ?? 0}</span>
                </div>
                {(stats?.openIssueCount ?? 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-danger">Probleme deschise</span>
                    <span className="text-sm font-semibold text-danger">{stats!.openIssueCount}</span>
                  </div>
                )}
              </div>
            </Card>

            {(site.latitude || site.longitude) && (
              <Card>
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Locație</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {site.latitude?.toFixed(5)}, {site.longitude?.toFixed(5)}
                </p>
                <p className="text-xs text-gray-500 mt-1">Rază geofence: {site.geofenceRadius}m</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {tab === 'employees' && (
        <div>
          {canManage && (
            <div className="mb-4">
              <Button icon={UserPlus} variant="secondary" onClick={() => setAssignOpen(true)}>
                Atribuie angajat
              </Button>
            </div>
          )}
          <Card>
            {!siteEmployees || siteEmployees.length === 0 ? (
              <div className="text-center py-8">
                <Users size={32} className="text-gray-300 mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-sm text-gray-500 mb-4">Niciun angajat atribuit la acest punct de lucru.</p>
                {canManage && (
                  <Button icon={UserPlus} variant="primary" size="sm" onClick={() => setAssignOpen(true)}>
                    Atribuie primul angajat
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {siteEmployees.map((emp) => (
                  <div
                    key={emp.employeeUuid}
                    className="flex items-center gap-3 py-3 px-1 group"
                  >
                    <button
                      onClick={() => navigate(`/employees/${emp.employeeUuid}`)}
                      className="flex items-center gap-3 flex-1 min-w-0 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors text-left -m-1 p-1"
                    >
                      <Avatar name={emp.name} size={36} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{emp.name}</p>
                        {emp.jobTitle && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Briefcase size={11} />
                            {emp.jobTitle}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar size={12} />
                        {formatDate(emp.assignedAt)}
                      </div>
                    </button>
                    {canManage && (
                      <button
                        onClick={() => setUnassignTarget({ employeeUuid: emp.employeeUuid, name: emp.name })}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-danger hover:bg-danger-50 dark:hover:bg-danger-950 transition-colors opacity-0 group-hover:opacity-100"
                        title="Elimină de pe punctul de lucru"
                      >
                        <UserMinus size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Assign Employee Modal */}
      <AssignEmployeeModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        siteUuid={uuid!}
        existingEmployeeUuids={(siteEmployees ?? []).map((e) => e.employeeUuid)}
        onAssigned={() => {
          queryClient.invalidateQueries({ queryKey: ['sites', uuid, 'employees'] });
          queryClient.invalidateQueries({ queryKey: ['sites', uuid, 'stats'] });
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteSite.mutate(uuid!, { onSuccess: () => navigate('/sites') });
        }}
        title="Șterge punct de lucru"
        description={`Sigur doriți să ștergeți punctul de lucru "${site.name}"? Inspecțiile și problemele asociate nu vor fi afectate.`}
        confirmLabel="Șterge"
        loading={deleteSite.isPending}
      />

      <UnassignConfirmDialog
        target={unassignTarget}
        siteUuid={uuid!}
        onClose={() => setUnassignTarget(null)}
        onRemoved={() => {
          setUnassignTarget(null);
          queryClient.invalidateQueries({ queryKey: ['sites', uuid, 'employees'] });
          queryClient.invalidateQueries({ queryKey: ['sites', uuid, 'stats'] });
        }}
      />
    </div>
  );
}

// ─── Assign Employee Modal ──────────────────────────────

interface AssignEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  siteUuid: string;
  existingEmployeeUuids: string[];
  onAssigned: () => void;
}

function AssignEmployeeModal({ open, onClose, siteUuid, existingEmployeeUuids, onAssigned }: AssignEmployeeModalProps) {
  const [search, setSearch] = useState('');
  const { data: employeesData } = useEmployees({ limit: 100 });
  const [assigning, setAssigning] = useState<string | null>(null);

  const allEmployees = employeesData?.data ?? [];
  const availableEmployees = allEmployees.filter(
    (emp) => !existingEmployeeUuids.includes(emp.uuid),
  );
  const filtered = search
    ? availableEmployees.filter(
        (emp) =>
          `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
          (emp.jobTitle?.toLowerCase().includes(search.toLowerCase()) ?? false),
      )
    : availableEmployees;

  const handleAssign = async (employee: EmployeeDto) => {
    setAssigning(employee.uuid);
    try {
      const { api } = await import('@/lib/api');
      await api.employees.assignSite(employee.uuid, { siteUuid });
      onAssigned();
      onClose();
      const { toast } = await import('sonner');
      toast.success(`${employee.lastName} ${employee.firstName} a fost atribuit la punctul de lucru`);
    } catch {
      const { toast } = await import('sonner');
      toast.error('Nu am putut atribui angajatul');
    } finally {
      setAssigning(null);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Atribuie angajat la punct de lucru" size="md">
      <div className="space-y-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Caută angajat..."
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 outline-none focus:border-primary focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900"
          />
        </div>

        <div className="max-h-80 overflow-y-auto -mx-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">
              {search ? 'Niciun angajat găsit.' : 'Toți angajații sunt deja atribuiți.'}
            </p>
          ) : (
            filtered.map((emp) => (
              <button
                key={emp.uuid}
                onClick={() => handleAssign(emp)}
                disabled={assigning === emp.uuid}
                className="w-full flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left disabled:opacity-50"
              >
                <Avatar name={`${emp.firstName} ${emp.lastName}`} size={36} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {emp.lastName} {emp.firstName}
                  </p>
                  {emp.jobTitle && (
                    <p className="text-xs text-gray-500">{emp.jobTitle}</p>
                  )}
                </div>
                {assigning === emp.uuid ? (
                  <Spinner size={16} />
                ) : (
                  <span className="text-xs font-medium text-primary">Atribuie</span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}

// ─── Unassign Confirm Dialog ────────────────────────────

interface UnassignConfirmDialogProps {
  target: { employeeUuid: string; name: string } | null;
  siteUuid: string;
  onClose: () => void;
  onRemoved: () => void;
}

function UnassignConfirmDialog({ target, siteUuid, onClose, onRemoved }: UnassignConfirmDialogProps) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!target) return;
    setLoading(true);
    try {
      const { api } = await import('@/lib/api');
      await api.employees.removeSite(target.employeeUuid, siteUuid);
      const { toast } = await import('sonner');
      toast.success(`${target.name} a fost eliminat de pe punctul de lucru`);
      onRemoved();
    } catch {
      const { toast } = await import('sonner');
      toast.error('Nu am putut elimina angajatul');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ConfirmDialog
      open={!!target}
      onClose={onClose}
      onConfirm={handleConfirm}
      title="Elimină angajat de pe punct de lucru"
      description={`Sigur doriți să eliminați pe ${target?.name} de pe acest punct de lucru? Angajatul nu va mai avea acces la datele acestui punct de lucru.`}
      confirmLabel="Elimină"
      loading={loading}
    />
  );
}
