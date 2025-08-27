import type { DashboardSummary } from '../../models';
import { apiSlice } from './apiSlice';

// Extension de l'API slice pour les endpoints relatifs aux tâches
export const dashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Récupérer toutes les tâches
    getDashboardSummary: builder.query<DashboardSummary, void>({
      query: () => '/dashboard/summary',
      providesTags: ['statistic'],
    })
  }),
});

// Export des hooks générés automatiquement
export const {
  useGetDashboardSummaryQuery,
} = dashboardApi;
