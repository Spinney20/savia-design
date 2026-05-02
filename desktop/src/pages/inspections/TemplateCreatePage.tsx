import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateTemplateSchema, type CreateTemplateInput } from '@ssm/shared';
import { useCreateTemplate } from '@/hooks/use-templates';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Input, TextArea } from '@/components/ui';

export default function TemplateCreatePage() {
  const navigate = useNavigate();
  const createTemplate = useCreateTemplate();

  const { control, handleSubmit, formState: { errors } } = useForm<CreateTemplateInput>({
    resolver: zodResolver(CreateTemplateSchema),
    defaultValues: {
      name: '',
      description: '',
      category: '',
    },
  });

  const onSubmit = (data: CreateTemplateInput) => {
    const cleaned = {
      ...data,
      description: data.description || undefined,
      category: data.category || undefined,
    };
    createTemplate.mutate(cleaned, {
      onSuccess: (template) => navigate(`/templates/${template.uuid}`),
    });
  };

  return (
    <div className="p-6 max-w-2xl">
      <PageHeader title="Șablon nou" className="mb-6" />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="space-y-5">
          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <Input
                label="Nume șablon *"
                placeholder="ex: Inspecție zilnică SSM"
                value={field.value}
                onChange={field.onChange}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <TextArea
                label="Descriere (opțional)"
                placeholder="Descrieți scopul acestui șablon de inspecție..."
                value={field.value ?? ''}
                onChange={field.onChange}
                rows={3}
              />
            )}
          />

          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Input
                label="Categorie (opțional)"
                placeholder="ex: SSM, Calitate, Mediu"
                value={field.value ?? ''}
                onChange={field.onChange}
              />
            )}
          />

          <p className="text-xs text-gray-500">
            După creare, vei putea adăuga secțiuni și întrebări în editorul de șabloane.
          </p>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => navigate('/templates')}>
              Anulează
            </Button>
            <Button type="submit" loading={createTemplate.isPending}>
              Creează șablon
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
