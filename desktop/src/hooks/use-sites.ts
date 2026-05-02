import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateSiteInput, UpdateSiteInput } from '@ssm/shared';
import type { ListParams } from '@ssm/api-client';
import { api } from '@/lib/api';
import { toast } from 'sonner';

export function useSiteTypes() {
  return useQuery({
    queryKey: ['site-types'],
    queryFn: () => api.sites.listTypes(),
    staleTime: 10 * 60_000,
  });
}

export function useSites(params?: ListParams) {
  return useQuery({
    queryKey: ['sites', params],
    queryFn: () => api.sites.list(params),
  });
}

export function useSite(uuid: string) {
  return useQuery({
    queryKey: ['sites', uuid],
    queryFn: () => api.sites.get(uuid),
    enabled: !!uuid,
  });
}

export function useCreateSite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSiteInput) => api.sites.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sites'] });
      toast.success('Punct de lucru adăugat');
    },
    onError: () => toast.error('Nu am putut adăuga punctul de lucru.'),
  });
}

export function useUpdateSite(uuid: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateSiteInput) => api.sites.update(uuid, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sites', uuid] });
      qc.invalidateQueries({ queryKey: ['sites'] });
      toast.success('Punct de lucru actualizat');
    },
    onError: () => toast.error('Nu am putut actualiza punctul de lucru.'),
  });
}

export function useDeleteSite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (uuid: string) => api.sites.remove(uuid),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sites'] });
      toast.success('Punct de lucru șters');
    },
    onError: () => toast.error('Nu am putut șterge punctul de lucru.'),
  });
}

export function useSiteStats(uuid: string) {
  return useQuery({
    queryKey: ['sites', uuid, 'stats'],
    queryFn: () => api.sites.getStats(uuid),
    enabled: !!uuid,
  });
}

export function useSiteEmployees(uuid: string) {
  return useQuery({
    queryKey: ['sites', uuid, 'employees'],
    queryFn: () => api.sites.listEmployees(uuid),
    enabled: !!uuid,
  });
}
