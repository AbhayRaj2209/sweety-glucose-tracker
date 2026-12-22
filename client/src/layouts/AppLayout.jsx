import { ROLES } from '@sweety/shared';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BrandMark, Button, Icon, IconButton } from '../components/ui/index.js';
import { useAuth } from '../features/auth/AuthContext.jsx';

const NAV = {
  [ROLES.PATIENT]: [
    { to: '/dashboard', label: 'Today' },
    { to: '/readings', label: 'Readings' },
    { to: '/reports', label: 'Reports' },
    { to: '/care-team', label: 'Care team' },
  ],
  [ROLES.DOCTOR]: [{ to: '/patients', label: 'Patients' }],
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  return (
    <>
      <header className={`app-header${menuOpen ? ' is-open' : ''}`}>
        <div className="container app-header__inner">
          <Link to="/" className="brand">
            <BrandMark />
            Sweety
          </Link>

          <nav className="nav" aria-label="Main">
            {NAV[user.role].map((item) => (
              <NavLink key={item.to} to={item.to} className="nav__link">
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="user-menu">
            <span className="user-menu__name">{user.name}</span>
            {user.role === ROLES.DOCTOR && <span className="role-tag">Doctor</span>}
            <Button variant="secondary" size="sm" onClick={logout}>
              Log out
            </Button>
          </div>

          <IconButton
            className="menu-toggle"
            label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </IconButton>
        </div>
      </header>

      <main className="container page">
        <Outlet />
      </main>
    </>
  );
}
