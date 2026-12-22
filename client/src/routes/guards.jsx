import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROLES } from '@sweety/shared';
import { Loading } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.jsx';

export const homeFor = (user) => (user?.role === ROLES.DOCTOR ? '/patients' : '/dashboard');

/** Renders child routes only for signed-in users, optionally restricted to roles. */
export function RequireAuth({ roles }) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Loading label="Restoring your session…" />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

/** Login/register pages: bounce signed-in users to their home page. */
export function GuestOnly() {
  const { status, user } = useAuth();
  if (status === 'loading') return <Loading />;
  if (status === 'authenticated') return <Navigate to={homeFor(user)} replace />;
  return <Outlet />;
}

export function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={homeFor(user)} replace />;
}
