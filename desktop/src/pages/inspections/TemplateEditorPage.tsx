import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { TemplateStructure, TemplateSection, InspectionTemplateVersionDto } from '@ssm/shared';
import { useTemplate, useUpdateTemplate, usePublishVersion } from '@/hooks/use-templates';
import { SectionEditor } from '@/components/templates/SectionEditor';
import { TemplatePreview } from '@/components/templates/TemplatePreview';
import { JsonViewToggle } from '@/components/templates/JsonViewToggle';
import { VersionHistoryList } from '@/components/templates/VersionHistoryList';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Tabs, Button, Input, TextArea, Spinner, ErrorState } from '@/components/ui';
import { Plus, Save, Upload, Download, FileUp, RotateCcw, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function TemplateEditorPage() {
  const { uuid } = useParams<{ uuid: string }>();
  const navigate = useNavigate();
  const { data: template, isLoading, isError, refetch } = useTemplate(uuid!);
  const updateTemplate = useUpdateTemplate(uuid!);
  const publishVersion = usePublishVersion(uuid!);

  const [tab, setTab] = useState('editor');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [changeNotes, setChangeNotes] = useState('');
  const [structure, setStructure] = useState<TemplateStructure>({ sections: [] });
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  useEffect(() => {
    if (template) {
      setName(template.name);
      setDescription(template.description ?? '');
      if (template.currentStructure) {
        setStructure(template.currentStructure);
      }
      setHasUnsavedChanges(false);
    }
  }, [template]);

  // Warn on navigation with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  const markDirty = useCallback(() => setHasUnsavedChanges(true), []);

  const updateStructure = useCallback((newStructure: TemplateStructure) => {
    setStructure(newStructure);
    setHasUnsavedChanges(true);
  }, []);

  if (isLoading) return <div className="flex items-center justify-center h-96"><Spinner message="Se încarcă..." /></div>;
  if (isError || !template) return <ErrorState onRetry={refetch} className="mt-16" />;

  // ─── Section operations ─────────────────────────────
  const addSection = () => {
    const newSection: TemplateSection = {
      id: crypto.randomUUID().slice(0, 8),
      title: '',
      order: structure.sections.length,
      questions: [],
    };
    updateStructure({ sections: [...structure.sections, newSection] });
  };

  const updateSection = (index: number, section: TemplateSection) => {
    const sections = [...structure.sections];
    sections[index] = section;
    updateStructure({ sections });
  };

  const removeSection = (index: number) => {
    updateStructure({
      sections: structure.sections.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i })),
    });
  };

  const moveSection = (from: number, direction: 'up' | 'down') => {
    const to = direction === 'up' ? from - 1 : from + 1;
    if (to < 0 || to >= structure.sections.length) return;
    const sections = [...structure.sections];
    [sections[from], sections[to]] = [sections[to]!, sections[from]!];
    updateStructure({ sections: sections.map((s, i) => ({ ...s, order: i })) });
  };

  const duplicateSection = (index: number) => {
    const original = structure.sections[index]!;
    const copy: TemplateSection = {
      ...original,
      id: crypto.randomUUID().slice(0, 8),
      title: `${original.title} (copie)`,
      order: structure.sections.length,
      questions: original.questions.map((q) => ({
        ...q,
        id: crypto.randomUUID().slice(0, 8),
      })),
    };
    updateStructure({ sections: [...structure.sections, copy] });
  };

  // ─── Validation ─────────────────────────────────────
  const validate = (): boolean => {
    if (structure.sections.length === 0) return false;
    for (const s of structure.sections) {
      if (!s.title.trim()) return false;
      if (s.questions.length === 0) return false;
      for (const q of s.questions) {
        if (!q.text.trim()) return false;
        if (q.type === 'SELECT' && (!q.options || q.options.length === 0)) return false;
      }
    }
    return true;
  };

  // ─── Save (metadata + structure) ────────────────────
  const handleSave = () => {
    updateTemplate.mutate(
      { name, description: description || null },
      { onSuccess: () => setHasUnsavedChanges(false) },
    );
  };

  // ─── Publish ────────────────────────────────────────
  const handlePublish = () => {
    setShowValidation(true);
    if (!validate()) {
      toast.error('Completați toate câmpurile obligatorii înainte de publicare.');
      return;
    }
    publishVersion.mutate(
      { structure, changeNotes: changeNotes || null },
      {
        onSuccess: () => {
          setChangeNotes('');
          setShowValidation(false);
          setHasUnsavedChanges(false);
          refetch();
        },
      },
    );
  };

  // ─── Export JSON ────────────────────────────────────
  const handleExport = () => {
    const data = JSON.stringify({ name, description, structure }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sablon-${name.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Șablon exportat');
  };

  // ─── Import JSON ────────────────────────────────────
  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (data.structure?.sections) {
          updateStructure(data.structure);
          if (data.name) setName(data.name);
          if (data.description) setDescription(data.description);
          toast.success('Șablon importat');
        } else {
          toast.error('Fișierul nu conține o structură de șablon validă.');
        }
      } catch {
        toast.error('Fișier JSON invalid.');
      }
    };
    input.click();
  };

  // ─── Rollback to version ────────────────────────────
  const handleRollback = (version: InspectionTemplateVersionDto) => {
    updateStructure(version.structure);
    toast.success(`Structura restaurată de la v${version.versionNumber}. Publicați o nouă versiune pentru a salva.`);
    setTab('editor');
  };

  // ─── Tabs ───────────────────────────────────────────
  const tabs = [
    { id: 'editor', label: 'Editor' },
    { id: 'preview', label: 'Previzualizare' },
    { id: 'versions', label: `Versiuni (${template.versions?.length ?? 0})` },
  ];

  return (
    <div className="p-6">
      <PageHeader
        title={template.name}
        subtitle={`v${template.currentVersionNumber ?? 0} — ${template.isActive ? 'Activ' : 'Inactiv'}`}
        actions={
          <div className="flex items-center gap-2">
            {hasUnsavedChanges && (
              <span className="text-xs text-warning-600 font-medium flex items-center gap-1">
                <AlertTriangle size={12} />
                Modificări nesalvate
              </span>
            )}
            <Button variant="ghost" size="sm" icon={FileUp} onClick={handleImport}>Import</Button>
            <Button variant="ghost" size="sm" icon={Download} onClick={handleExport}>Export</Button>
            <Button
              variant="outline"
              icon={Save}
              loading={updateTemplate.isPending}
              onClick={handleSave}
            >
              Salvează
            </Button>
            <Button
              icon={Upload}
              loading={publishVersion.isPending}
              onClick={handlePublish}
              disabled={structure.sections.length === 0}
            >
              Publică versiune
            </Button>
          </div>
        }
        className="mb-6"
      />

      <Tabs tabs={tabs} activeTab={tab} onChange={setTab} className="mb-6" />

      {tab === 'editor' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            {structure.sections.map((section, i) => (
              <SectionEditor
                key={section.id}
                section={section}
                index={i}
                totalSections={structure.sections.length}
                onChange={(s) => updateSection(i, s)}
                onRemove={() => removeSection(i)}
                onMoveUp={() => moveSection(i, 'up')}
                onMoveDown={() => moveSection(i, 'down')}
                onDuplicate={() => duplicateSection(i)}
                showValidation={showValidation}
              />
            ))}
            <Button variant="secondary" icon={Plus} onClick={addSection} type="button">
              Adaugă secțiune
            </Button>

            <JsonViewToggle structure={structure} />
          </div>

          <div className="space-y-4">
            <Card>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Detalii șablon</h3>
              <div className="space-y-3">
                <Input label="Nume" value={name} onChange={(e) => { setName(e.target.value); markDirty(); }} />
                <TextArea
                  label="Descriere"
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); markDirty(); }}
                  rows={3}
                />
              </div>
            </Card>

            <Card>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Note publicare</h3>
              <TextArea
                placeholder="Ce s-a schimbat în această versiune..."
                value={changeNotes}
                onChange={(e) => setChangeNotes(e.target.value)}
                rows={3}
              />
            </Card>

            <Card>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">Statistici</h3>
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <p>{structure.sections.length} secțiuni</p>
                <p>{structure.sections.reduce((s, sec) => s + sec.questions.length, 0)} întrebări</p>
                <p>{structure.sections.reduce((s, sec) => s + sec.questions.filter((q) => q.required).length, 0)} obligatorii</p>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'preview' && (
        structure.sections.length > 0 ? (
          <TemplatePreview structure={structure} />
        ) : (
          <p className="text-sm text-gray-500">Adăugați secțiuni pentru a vedea previzualizarea.</p>
        )
      )}

      {tab === 'versions' && (
        <div className="space-y-4">
          <VersionHistoryList versions={template.versions ?? []} onRollback={handleRollback} />
        </div>
      )}
    </div>
  );
}
