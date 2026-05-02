import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UpdateSiteSchema, type UpdateSiteInput, SITE_STATUSES } from '@ssm/shared';
import { useSite, useUpdateSite, useSiteTypes } from '@/hooks/use-sites';
import { useAuthStore } from '@/stores';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Input, DateInput, TextArea, Select, Spinner, ErrorState } from '@/components/ui';

const STATUS_OPTIONS = SITE_STATUSES.map((s) => ({
  value: s,
  label: s === 'ACTIVE' ? 'Activ' : s === 'PAUSED' ? 'Suspendat' : s === 'COMPLETED' ? 'Finalizat' : 'Închis',
}));

export default function SiteEditPage() {
  const { uuid } = useParams<{ uuid: string }>();
  const navigate = useNavigate();
  const { data: site, isLoading, isError, refetch } = useSite(uuid!);
  const updateSite = useUpdateSite(uuid!);
  const user = useAuthStore((s) => s.user);
  const { data: siteTypes } = useSiteTypes();
  const allocatedAgencies = user?.allocatedAgencies ?? [];
  const agencyOptions = allocatedAgencies.map((a) => ({ value: a.uuid, label: a.name }));
  const typeLabels: Record<string, string> = { SANTIER: 'Șantier', BIROU: 'Birou' };
  const typeOptions = (siteTypes ?? ['SANTIER', 'BIROU']).map((t) => ({ value: t, label: typeLabels[t] ?? t }));

  const { control, handleSubmit, reset, formState: { errors } } = useForm<UpdateSiteInput>({
    resolver: zodResolver(UpdateSiteSchema),
  });

  useEffect(() => {
    if (site) {
      reset({
        name: site.name,
        type: site.type,
        agencyUuid: site.agencyUuid,
        code: site.code,
        address: site.address,
        city: site.city,
        county: site.county,
        description: site.description,
        status: site.status,
        startDate: site.startDate,
        estimatedEnd: site.estimatedEnd,
        actualEnd: site.actualEnd,
        latitude: site.latitude,
        longitude: site.longitude,
        geofenceRadius: site.geofenceRadius,
      });
    }
  }, [site, reset]);

  if (isLoading) return <div className="flex items-center justify-center h-96"><Spinner message="Se încarcă..." /></div>;
  if (isError || !site) return <ErrorState onRetry={refetch} className="mt-16" />;

  const onSubmit = (data: UpdateSiteInput) => {
    updateSite.mutate(data, { onSuccess: () => navigate(`/sites/${uuid}`) });
  };

  return (
    <div className="p-6 max-w-2xl">
      <PageHeader title={`Editează: ${site.name}`} className="mb-6" />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <Input
                  label="Nume *"
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  error={errors.name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="code"
              render={({ field }) => (
                <Input
                  label="Cod"
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select
                  label="Tip"
                  options={typeOptions}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Select
                  label="Status"
                  options={STATUS_OPTIONS}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          {agencyOptions.length > 1 && (
            <Controller
              control={control}
              name="agencyUuid"
              render={({ field }) => (
                <Select
                  label="Agenție"
                  options={agencyOptions}
                  value={field.value ?? ''}
                  onChange={field.onChange}
                />
              )}
            />
          )}

          <Controller
            control={control}
            name="address"
            render={({ field }) => (
              <Input label="Adresă" value={field.value ?? ''} onChange={field.onChange} />
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <Controller control={control} name="city" render={({ field }) => (
              <Input label="Oraș" value={field.value ?? ''} onChange={field.onChange} />
            )} />
            <Controller control={control} name="county" render={({ field }) => (
              <Input label="Județ" value={field.value ?? ''} onChange={field.onChange} />
            )} />
          </div>

          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <TextArea label="Descriere" value={field.value ?? ''} onChange={field.onChange} rows={3} />
            )}
          />

          <div className="grid grid-cols-3 gap-4">
            <Controller control={control} name="startDate" render={({ field }) => (
              <DateInput label="Data început" value={field.value ?? ''} onChange={field.onChange} />
            )} />
            <Controller control={control} name="estimatedEnd" render={({ field }) => (
              <DateInput label="Sfârșit estimat" value={field.value ?? ''} onChange={field.onChange} />
            )} />
            <Controller control={control} name="actualEnd" render={({ field }) => (
              <DateInput label="Sfârșit efectiv" value={field.value ?? ''} onChange={field.onChange} />
            )} />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => navigate(`/sites/${uuid}`)}>
              Anulează
            </Button>
            <Button type="submit" loading={updateSite.isPending}>
              Salvează modificările
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
