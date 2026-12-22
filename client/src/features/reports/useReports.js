import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { reportsApi } from '../../api/endpoints.js';
import { queryKeys } from '../readings/useReadings.js';

export function useReportSummary(patientId, date) {
  return useQuery({
    queryKey: queryKeys.summary(patientId, date),
    queryFn: () => reportsApi.summary(patientId, date),
    placeholderData: keepPreviousData,
  });
}

export function useTrend(patientId, month) {
  return useQuery({
    queryKey: queryKeys.trend(patientId, month),
    queryFn: () => reportsApi.trend(patientId, month),
    placeholderData: keepPreviousData,
  });
}
