import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Navigation() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link to={isAuthenticated ? '/events' : '/'} className="text-xl font-black tracking-tight text-slate-900">
          Gather<span className="text-indigo-600">.</span>
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-5">
          {isAuthenticated ? (
            <>
              <Link to="/events" className="text-sm font-semibold text-slate-600 hover:text-indigo-700">
                Events
              </Link>
              <Link to="/bookings" className="text-sm font-semibold text-slate-600 hover:text-indigo-700">
                My bookings
              </Link>
              {user?.role === 'ADMIN' && (
                <Link to="/admin" className="text-sm font-semibold text-slate-600 hover:text-indigo-700">
                  Admin
                </Link>
              )}
              <span className="hidden text-sm text-slate-500 md:inline">{user?.name}</span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-slate-600">Sign in</Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white"
              >
                Join now
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
