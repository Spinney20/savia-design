import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateSiteSchema, type CreateSiteInput } from '@ssm/shared';
import { useCreateSite, useSiteTypes } from '@/hooks/use-sites';
import { useAuthStore } from '@/stores';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Input, DateInput, TextArea, Select } from '@/components/ui';

const TYPE_LABELS: Record<string, string> = {
  SANTIER: 'Șantier',
  BIROU: 'Birou',
};

export default function SiteCreatePage() {
  const navigate = useNavigate();
  const createSite = useCreateSite();
  const user = useAuthStore((s) => s.user);
  const { data: siteTypes } = useSiteTypes();
  const allocatedAgencies = user?.allocatedAgencies ?? [];

  const agencyOptions = allocatedAgencies.map((a) => ({ value: a.uuid, label: a.name }));
  const typeOptions = (siteTypes ?? ['SANTIER', 'BIROU']).map((t) => ({
    value: t,
    label: TYPE_LABELS[t] ?? t,
  }));

  const { control, handleSubmit, formState: { errors } } = useForm<CreateSiteInput>({
    resolver: zodResolver(CreateSiteSchema),
    defaultValues: {
      name: '',
      type: 'SANTIER',
      code: '',
      address: '',
      city: '',
      county: '',
      description: '',
      startDate: '',
      estimatedEnd: '',
      agencyUuid: agencyOptions.length === 1 ? agencyOptions[0]!.value : '',
    },
  });

  const selectedType = useWatch({ control, name: 'type' });
  const [isPermanent, setIsPermanent] = useState(selectedType !== 'SANTIER');

  // Sync isPermanent when type changes
  useEffect(() => {
    setIsPermanent(selectedType !== 'SANTIER');
  }, [selectedType]);

  const onSubmit = (data: CreateSiteInput) => {
    const cleaned = {
      ...data,
      code: data.code || undefined,
      address: data.address || undefined,
      city: data.city || undefined,
      county: data.county || undefined,
      description: data.description || undefined,
      // Clear dates for permanent sites
      startDate: isPermanent ? undefined : (data.startDate || undefined),
      estimatedEnd: isPermanent ? undefined : (data.estimatedEnd || undefined),
    };
    createSite.mutate(cleaned, { onSuccess: () => navigate('/sites') });
  };

  return (
    <div className="p-6 max-w-2xl">
      <PageHeader title="Punct de lucru nou" className="mb-6" />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <Input
                  label="Nume *"
                  placeholder="ex: Bloc Residence Park"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  label="Tip *"
                  options={typeOptions}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.type?.message}
                />
              )}
            />
          </div>

          <Controller
            control={control}
            name="agencyUuid"
            render={({ field }) => (
              <Select
                label="Agenție *"
                placeholder="Selectează agenția..."
                options={agencyOptions}
                value={field.value}
                onChange={field.onChange}
                error={errors.agencyUuid?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="code"
            render={({ field }) => (
              <Input
                label="Cod (opțional)"
                placeholder="ex: S-001"
                value={field.value ?? ''}
                onChange={field.onChange}
              />
            )}
          />

          <Controller
            control={control}
            name="address"
            render={({ field }) => (
              <Input label="Adresă" placeholder="Strada, număr..." value={field.value ?? ''} onChange={field.onChange} />
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <Controller control={control} name="city" render={({ field }) => (
              <Input label="Oraș" placeholder="ex: București" value={field.value ?? ''} onChange={field.onChange} />
            )} />
            <Controller control={control} name="county" render={({ field }) => (
              <Input label="Județ" placeholder="ex: Ilfov" value={field.value ?? ''} onChange={field.onChange} />
            )} />
          </div>

          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <TextArea label="Descriere (opțional)" placeholder="Detalii..." value={field.value ?? ''} onChange={field.onChange} rows={3} />
            )}
          />

          <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
            <label className="flex items-center gap-3 cursor-pointer mb-4">
              <input
                type="checkbox"
                checked={isPermanent}
                onChange={(e) => setIsPermanent(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Punct de lucru permanent</span>
              <span className="text-xs text-gray-400">(fără dată de început/sfârșit)</span>
            </label>
            {!isPermanent && (
              <div className="grid grid-cols-2 gap-4">
                <Controller control={control} name="startDate" render={({ field }) => (
                  <DateInput label="Data început" value={field.value ?? ''} onChange={field.onChange} />
                )} />
                <Controller control={control} name="estimatedEnd" render={({ field }) => (
                  <DateInput label="Sfârșit estimat" value={field.value ?? ''} onChange={field.onChange} />
                )} />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => navigate('/sites')}>Anulează</Button>
            <Button type="submit" loading={createSite.isPending}>Adaugă punct de lucru</Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
