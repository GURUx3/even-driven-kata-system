import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Navigation() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link
          to={isAuthenticated ? '/events' : '/'}
          aria-label="Gather home"
          className="wordmark"
        >
          Gather<span className="wordmark__period">.</span>
        </Link>

        {isAuthenticated ? (
          <>
            <nav aria-label="Primary navigation" className="topbar__nav">
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `topbar__link${isActive ? ' is-active' : ''}`
                }
              >
                Events
              </NavLink>
              <NavLink
                to="/bookings"
                className={({ isActive }) =>
                  `topbar__link${isActive ? ' is-active' : ''}`
                }
              >
                My bookings
              </NavLink>
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `topbar__link${isActive ? ' is-active' : ''}`
                  }
                >
                  Admin
                </NavLink>
              )}
            </nav>
            <div className="topbar__account">
              <span className="topbar__user">{user?.name}</span>
              <button
                type="button"
                onClick={logout}
                className="button button--quiet topbar__sign-out"
              >
                Sign out
              </button>
            </div>
          </>
        ) : (
          <nav aria-label="Primary navigation" className="topbar__public-nav">
            <Link to="/login" className="topbar__link">
              Sign in
            </Link>
            <Link to="/register" className="button button--primary">
              Join Gather
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
