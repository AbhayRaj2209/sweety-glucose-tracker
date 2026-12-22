import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { careApi } from '../../api/endpoints.js';

export const useCareTeam = () => useQuery({ queryKey: ['care-team'], queryFn: careApi.doctors });

export function useCareTeamMutations() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: ['care-team'] });
  return {
    share: useMutation({ mutationFn: careApi.share, onSuccess }),
    revoke: useMutation({ mutationFn: careApi.revoke, onSuccess }),
  };
}

export const usePatients = () => useQuery({ queryKey: ['patients'], queryFn: careApi.patients });

export const usePatient = (id) => useQuery({ queryKey: ['patients', id], queryFn: () => careApi.patient(id) });
