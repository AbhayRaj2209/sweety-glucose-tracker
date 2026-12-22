import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { readingsApi, reportsApi } from '../../api/endpoints.js';

export const queryKeys = {
  readings: (patientId, params) => ['readings', patientId ?? 'me', params],
  summary: (patientId, date) => ['reports', patientId ?? 'me', 'summary', date],
  trend: (patientId, month) => ['reports', patientId ?? 'me', 'trend', month],
};

/** Paginated readings for the signed-in patient, or a doctor's patient when patientId is given. */
export function useReadingsList(params, patientId) {
  return useQuery({
    queryKey: queryKeys.readings(patientId, params),
    queryFn: () => reportsApi.readings(patientId, params),
    placeholderData: keepPreviousData,
  });
}

/** Create / update / delete, refreshing every list and report afterwards. */
export function useReadingMutations() {
  const queryClient = useQueryClient();
  const onSuccess = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['readings'] }),
      queryClient.invalidateQueries({ queryKey: ['reports'] }),
    ]);

  return {
    create: useMutation({ mutationFn: readingsApi.create, onSuccess }),
    update: useMutation({ mutationFn: ({ id, ...body }) => readingsApi.update(id, body), onSuccess }),
    remove: useMutation({ mutationFn: readingsApi.remove, onSuccess }),
  };
}
