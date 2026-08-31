import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Header.css';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const { user, isAdmin, isLeader, logout } = useAuth();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
  };

  const navLinks = [
    { path: '/', label: 'Inicio' },
    { path: '/events', label: 'Eventos' },
    { path: '/categories', label: 'Categorías' },
  ];

  const adminLinks = [
    { path: '/admin/users', label: 'Usuarios' },
    { path: '/admin/categories', label: 'Gestión Categorías' },
    { path: '/admin/events', label: 'Gestión Eventos' },
  ];

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo" aria-label="PlanCity Home">
          <span className="material-symbols-outlined icon-lg logo-icon" aria-hidden="true">apartment</span>
          <span className="logo-text">PlanCity</span>
        </Link>

        <nav className="nav" role="navigation" aria-label="Navegación principal">
          <ul className="nav-list">
            {navLinks.map((link) => (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {isAdmin && (
              <>
                <li className="nav-divider" aria-hidden="true"></li>
                {adminLinks.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className={`nav-link admin-link ${location.pathname === link.path ? 'active' : ''}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </>
            )}
          </ul>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            title={theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {user ? (
            <div className="user-menu">
              <Link to="/profile" className="profile-link" aria-label="Editar perfil">
                <img
                  src={user.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(user.name || 'usuario')}`}
                  alt={user.name}
                  className="user-avatar"
                />
              </Link>
              {user.role === 'user' && (
                <Link to="/favorites" className="btn btn-ghost">
                  <span className="material-symbols-outlined icon" aria-hidden="true">favorite</span>
                  Favoritos
                </Link>
              )}
              <span className="user-name">{user.name}</span>
              <span className={`role-badge ${isLeader ? 'leader' : user.role}`}>{isLeader ? 'Líder' : user.role}</span>
              <button onClick={handleLogout} className="btn btn-outline">
                <span className="material-symbols-outlined icon" aria-hidden="true">logout</span>
                Cerrar sesión
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost">
                Iniciar sesión
              </Link>
              <Link to="/register" className="btn btn-primary">
                Registrarse
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}