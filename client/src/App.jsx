import { ROLES } from '@sweety/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './components/Toast.jsx';
import { Loading } from './components/ui/index.js';
import { AuthProvider } from './features/auth/AuthContext.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import RegisterPage from './features/auth/RegisterPage.jsx';
import { AppLayout } from './layouts/AppLayout.jsx';
import { GuestOnly, HomeRedirect, RequireAuth } from './routes/guards.jsx';

// Pages behind login are split into their own chunks (the chart library is large).
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage.jsx'));
const ReadingsPage = lazy(() => import('./features/readings/ReadingsPage.jsx'));
const ReportsPage = lazy(() => import('./features/reports/ReportsPage.jsx'));
const CareTeamPage = lazy(() => import('./features/care/CareTeamPage.jsx'));
const PatientsPage = lazy(() => import('./features/care/PatientsPage.jsx'));
const PatientDetailPage = lazy(() => import('./features/care/PatientDetailPage.jsx'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (count, err) => count < 2 && !(err?.response?.status < 500),
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route element={<GuestOnly />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                <Route element={<RequireAuth />}>
                  <Route element={<AppLayout />}>
                    <Route index element={<HomeRedirect />} />

                    <Route element={<RequireAuth roles={[ROLES.PATIENT]} />}>
                      <Route path="/dashboard" element={<DashboardPage />} />
                      <Route path="/readings" element={<ReadingsPage />} />
                      <Route path="/reports" element={<ReportsPage />} />
                      <Route path="/care-team" element={<CareTeamPage />} />
                    </Route>

                    <Route element={<RequireAuth roles={[ROLES.DOCTOR]} />}>
                      <Route path="/patients" element={<PatientsPage />} />
                      <Route path="/patients/:patientId" element={<PatientDetailPage />} />
                    </Route>
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
