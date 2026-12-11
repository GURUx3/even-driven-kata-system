import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Navigation() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-[#e8e2d9] bg-[#f8f6f1]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to={isAuthenticated ? '/events' : '/'}
          className="group flex items-center gap-3 rounded-xl"
        >
          <span className="grid size-10 place-items-center rounded-[0.9rem] bg-[#292238] text-lg font-black text-[#dafa7c] transition-transform duration-150 group-hover:rotate-[-5deg]">
            G
          </span>
          <span>
            <span className="block text-lg font-bold tracking-[-0.04em] text-[#292438]">
              Gather<span className="text-[#d96a4a]">.</span>
            </span>
            <span className="hidden text-[0.65rem] font-medium tracking-wide text-[#8b8292] sm:block">
              Make room for more
            </span>
          </span>
        </Link>
        <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2">
          {isAuthenticated ? (
            <>
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                    isActive ? 'bg-[#ece7f1] text-[#514167]' : 'text-[#726b7c] hover:bg-white hover:text-[#292438]'
                  }`
                }
              >
                Events
              </NavLink>
              <NavLink
                to="/bookings"
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                    isActive ? 'bg-[#ece7f1] text-[#514167]' : 'text-[#726b7c] hover:bg-white hover:text-[#292438]'
                  }`
                }
              >
                My bookings
              </NavLink>
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 ${
                      isActive ? 'bg-[#ece7f1] text-[#514167]' : 'text-[#726b7c] hover:bg-white hover:text-[#292438]'
                    }`
                  }
                >
                  Admin
                </NavLink>
              )}
              <span className="hidden h-8 w-px bg-[#e6e0d7] sm:block" aria-hidden="true" />
              <span className="hidden items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-sm font-semibold text-[#514a5c] shadow-[0_1px_3px_rgba(41,34,56,0.05)] md:flex">
                <span className="grid size-7 place-items-center rounded-full bg-[#f2e7dc] text-xs font-bold text-[#a64f38]">
                  {user?.name.slice(0, 1).toUpperCase()}
                </span>
                {user?.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="ml-1 rounded-xl border border-[#ded8d0] px-3 py-2 text-sm font-semibold text-[#655d6e] transition-[background-color,border-color,transform] duration-150 hover:border-[#cfc5b9] hover:bg-white active:scale-[0.96]"
              >
                <span className="hidden sm:inline">Sign out</span>
                <span className="sm:hidden">Exit</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-[#655d6e] transition-colors duration-150 hover:bg-white hover:text-[#292438]">
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#d96a4a] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_15px_rgba(217,106,74,0.18)] transition-[background-color,box-shadow,transform] duration-150 hover:bg-[#c85a3c] hover:shadow-[0_8px_18px_rgba(217,106,74,0.24)] active:scale-[0.96]"
              >
                Join Gather
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
