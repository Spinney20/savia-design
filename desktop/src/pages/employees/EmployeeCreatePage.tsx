import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateEmployeeSchema, type CreateEmployeeInput } from '@ssm/shared';
import { useCreateEmployee } from '@/hooks/use-employees';
import { useAuthStore } from '@/stores';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, Button, Input, DateInput, Select } from '@/components/ui';

export default function EmployeeCreatePage() {
  const navigate = useNavigate();
  const createEmployee = useCreateEmployee();
  const user = useAuthStore((s) => s.user);
  const allocatedAgencies = user?.allocatedAgencies ?? [];
  const agencyOptions = allocatedAgencies.map((a) => ({ value: a.uuid, label: a.name }));

  const { control, handleSubmit, formState: { errors } } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(CreateEmployeeSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      agencyUuid: agencyOptions.length === 1 ? agencyOptions[0]!.value : '',
      phone: '',
      email: '',
      jobTitle: '',
    },
  });

  const onSubmit = (data: CreateEmployeeInput) => {
    createEmployee.mutate(data, { onSuccess: () => navigate('/employees') });
  };

  return (
    <div className="p-6 max-w-2xl">
      <PageHeader title="Angajat nou" className="mb-6" />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="firstName"
              render={({ field }) => (
                <Input
                  label="Prenume *"
                  placeholder="Prenume..."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.firstName?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="lastName"
              render={({ field }) => (
                <Input
                  label="Nume *"
                  placeholder="Nume..."
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.lastName?.message}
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
            name="cnp"
            render={({ field }) => (
              <Input
                label="CNP (opțional)"
                placeholder="1234567890123"
                value={field.value ?? ''}
                onChange={field.onChange}
                error={errors.cnp?.message}
                maxLength={13}
              />
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="phone"
              render={({ field }) => (
                <Input label="Telefon" placeholder="07..." value={field.value ?? ''} onChange={field.onChange} />
              )}
            />
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <Input label="Email" type="email" placeholder="email@..." value={field.value ?? ''} onChange={field.onChange} error={errors.email?.message} />
              )}
            />
          </div>

          <Controller
            control={control}
            name="jobTitle"
            render={({ field }) => (
              <Input label="Funcție" placeholder="ex: Inginer SSM" value={field.value ?? ''} onChange={field.onChange} />
            )}
          />

          <Controller
            control={control}
            name="hireDate"
            render={({ field }) => (
              <DateInput label="Data angajării" value={field.value ?? ''} onChange={field.onChange} />
            )}
          />

          <div className="flex gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => navigate('/employees')}>
              Anulează
            </Button>
            <Button type="submit" loading={createEmployee.isPending}>
              Adaugă angajat
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
