import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import Scene from './Scene.jsx';
import { Sun, Leaf, Book, Plus } from './Icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppShell() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();

  const links = [
    { to: '/', label: 'Today', icon: Sun, end: true },
    { to: '/foods', label: 'Foods', icon: Leaf },
    { to: '/journal', label: 'Journal', icon: Book },
    ...(isAdmin ? [{ to: '/admin/add-food', label: 'Add food', icon: Plus }] : []),
  ];

  const display = user?.name || user?.email?.split('@')[0] || 'You';

  return (
    <div className="app">
      <Scene quiet />
      <header className="app-header">
        <nav className="app-nav" aria-label="Main">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `app-nav__link ${isActive ? 'is-active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Logo />
        <div className="app-user">
          <span className="app-user__name" title={user?.email}>
            {display}
            {isAdmin && <em className="app-user__role">admin</em>}
          </span>
          <button type="button" className="app-user__logout" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="app-main" key={location.pathname}>
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="Main">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `tabbar__link ${isActive ? 'is-active' : ''}`}>
            <Icon width={20} height={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
