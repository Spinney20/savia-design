import { useState } from 'react';
import { useIssueCategories, useCreateIssueCategory, useUpdateIssueCategory, useDeleteIssueCategory } from '@/hooks/use-issues';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Input, Modal, Spinner, ErrorState, ConfirmDialog } from '@/components/ui';
import { Plus, Pencil, Trash2, Tags, GripVertical, AlertTriangle } from 'lucide-react';
import type { IssueCategoryDto } from '@ssm/shared';

const PRESET_COLORS = ['#EF4444', '#F97316', '#F59E0B', '#16A34A', '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280'];

interface CategoryFormState {
  name: string;
  description: string;
  color: string;
}

const EMPTY_FORM: CategoryFormState = { name: '', description: '', color: '#3B82F6' };

export default function CategoriesPage() {
  const { data, isLoading, isError, refetch } = useIssueCategories();
  const createCategory = useCreateIssueCategory();
  const updateCategory = useUpdateIssueCategory();
  const deleteCategory = useDeleteIssueCategory();

  const [formOpen, setFormOpen] = useState(false);
  const [editingUuid, setEditingUuid] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<IssueCategoryDto | null>(null);
  const [deleteUsage, setDeleteUsage] = useState<{ total: number; open: number } | null>(null);
  const [loadingUsage, setLoadingUsage] = useState(false);

  const openCreate = () => {
    setEditingUuid(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (cat: IssueCategoryDto) => {
    setEditingUuid(cat.uuid);
    setForm({ name: cat.name, description: cat.description ?? '', color: cat.color ?? '#3B82F6' });
    setFormOpen(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      color: form.color,
    };

    if (editingUuid) {
      updateCategory.mutate({ uuid: editingUuid, ...payload }, { onSuccess: () => setFormOpen(false) });
    } else {
      createCategory.mutate(payload, { onSuccess: () => setFormOpen(false) });
    }
  };

  const openDelete = async (cat: IssueCategoryDto) => {
    setDeleteTarget(cat);
    setDeleteUsage(null);
    setLoadingUsage(true);
    try {
      const usage = await api.issues.getCategoryUsage(cat.uuid);
      setDeleteUsage(usage);
    } catch {
      setDeleteUsage({ total: 0, open: 0 });
    } finally {
      setLoadingUsage(false);
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteCategory.mutate(deleteTarget.uuid, {
      onSuccess: () => {
        setDeleteTarget(null);
        setDeleteUsage(null);
      },
    });
  };

  if (isError) return <ErrorState onRetry={refetch} className="mt-16" />;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <PageHeader
        title="Categorii probleme"
        subtitle="Gestionați categoriile utilizate la raportarea problemelor."
        badge={data?.length}
        actions={
          <Button icon={Plus} onClick={openCreate}>Adaugă categorie</Button>
        }
        className="mb-6"
      />

      {isLoading ? (
        <Spinner message="Se încarcă..." className="mt-16" />
      ) : data?.length === 0 ? (
        <Card className="text-center py-12">
          <Tags size={40} className="text-gray-300 mx-auto mb-3" strokeWidth={1.5} />
          <p className="text-sm text-gray-500 mb-4">Nu aveți categorii. Creați prima categorie.</p>
          <Button icon={Plus} onClick={openCreate}>Adaugă categorie</Button>
        </Card>
      ) : (
        <div className="space-y-2">
          {data?.map((cat) => (
            <Card key={cat.uuid} className="group">
              <div className="flex items-center gap-3">
                <GripVertical size={16} className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: (cat.color ?? '#6b7280') + '18' }}
                >
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color ?? '#6b7280' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">{cat.name}</p>
                  {cat.description && <p className="text-xs text-gray-500 truncate">{cat.description}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" icon={Pencil} onClick={() => openEdit(cat)}>
                    Editează
                  </Button>
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => openDelete(cat)}>
                    Șterge
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUuid ? 'Editează categorie' : 'Adaugă categorie'}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Nume categorie"
            placeholder="ex: Echipament protecție lipsă"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
          <Input
            label="Descriere (opțional)"
            placeholder="Descriere scurtă..."
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Culoare</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, color: c }))}
                  className="w-8 h-8 rounded-lg transition-all duration-150"
                  style={{
                    backgroundColor: c,
                    outline: form.color === c ? `2px solid ${c}` : 'none',
                    outlineOffset: '2px',
                    transform: form.color === c ? 'scale(1.1)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)} className="flex-1">Anulează</Button>
            <Button
              onClick={handleSubmit}
              loading={createCategory.isPending || updateCategory.isPending}
              className="flex-1"
            >
              {editingUuid ? 'Salvează' : 'Creează'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation with usage warning */}
      <Modal
        open={!!deleteTarget}
        onClose={() => { setDeleteTarget(null); setDeleteUsage(null); }}
        title="Șterge categorie"
        size="sm"
      >
        <div className="flex flex-col items-center text-center py-2">
          <div className="w-12 h-12 rounded-full bg-danger-50 flex items-center justify-center mb-4">
            <Trash2 size={24} className="text-danger" />
          </div>
          <p className="text-sm text-gray-700 mb-2">
            Sigur doriți să ștergeți categoria <strong>„{deleteTarget?.name}"</strong>?
          </p>

          {loadingUsage ? (
            <Spinner size={20} className="my-3" />
          ) : deleteUsage && (deleteUsage.total > 0 || deleteUsage.open > 0) ? (
            <div className="bg-warning-50 border border-warning-200 rounded-xl p-3 w-full mb-4 mt-2">
              <div className="flex items-start gap-2">
                <AlertTriangle size={16} className="text-warning-600 shrink-0 mt-0.5" />
                <div className="text-left">
                  <p className="text-sm font-medium text-warning-800">Atenție</p>
                  <p className="text-xs text-warning-700 mt-0.5">
                    Această categorie este folosită de <strong>{deleteUsage.total} {deleteUsage.total === 1 ? 'problemă' : 'probleme'}</strong>
                    {deleteUsage.open > 0 && (
                      <>, din care <strong>{deleteUsage.open} {deleteUsage.open === 1 ? 'este deschisă' : 'sunt deschise'}</strong></>
                    )}.
                    După ștergere, aceste probleme vor apărea fără categorie.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-500 mb-4">Nicio problemă nu folosește această categorie.</p>
          )}

          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" onClick={() => { setDeleteTarget(null); setDeleteUsage(null); }}>
              Anulează
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              loading={deleteCategory.isPending}
              onClick={handleDelete}
              disabled={loadingUsage}
            >
              Șterge
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
