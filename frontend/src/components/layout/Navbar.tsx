import { useId, useState } from 'react';
import {
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type { ApiHealthStatus } from './MainLayout';

interface NavbarProps {
  apiStatus: ApiHealthStatus;
}

export function Navbar({ apiStatus }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navListId = useId();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };

  const statusConfig =
    apiStatus === 'ready'
      ? { dot: 'bg-success', label: 'API Ready' }
      : apiStatus === 'offline'
        ? { dot: 'bg-light-error', label: 'API Offline' }
        : { dot: 'bg-warning', label: 'Checking API' };

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            onClick={closeMenu}
            className="inline-flex items-center gap-2 rounded-sm text-light-on-surface transition-colors hover:text-light-primary"
          >
            <Ticket className="size-6 text-light-primary" aria-hidden="true" />
            <span className="font-headline text-2xl font-semibold tracking-tight">
              Encore
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex md:items-center md:gap-6">
            <NavLink
              to="/"
              end
              className="nav-link border-b-2 border-transparent py-1.5 text-sm font-semibold text-light-on-surface-variant transition-colors hover:text-light-on-surface"
            >
              Events
            </NavLink>
            <NavLink
              to="/my-bookings"
              className="nav-link border-b-2 border-transparent py-1.5 text-sm font-semibold text-light-on-surface-variant transition-colors hover:text-light-on-surface"
            >
              My Bookings
            </NavLink>
            <NavLink
              to="/admin"
              className="nav-link inline-flex items-center gap-1.5 border-b-2 border-transparent py-1.5 text-sm font-semibold text-light-on-surface-variant transition-colors hover:text-light-on-surface"
            >
              {user?.role === 'admin' && (
                <ShieldCheck className="size-4 text-light-primary" aria-hidden="true" />
              )}
              <span>{user?.role === 'admin' ? 'Admin' : 'Host Event'}</span>
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 sm:inline-flex">
            <span
              className={`size-2 rounded-full ${statusConfig.dot}`}
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-medium text-light-on-surface-variant">
              {statusConfig.label}
            </span>
          </div>

          {isAuthenticated && user ? (
            <div className="hidden items-center gap-2.5 md:flex">
              <div className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 text-sm">
                <UserIcon className="size-4 text-light-primary" aria-hidden="true" />
                <span className="max-w-36 truncate font-medium text-light-on-surface">
                  {user.name}
                </span>
                {user.role === 'admin' && (
                  <span className="rounded-full bg-light-primary/10 px-2 py-0.5 text-xs font-semibold text-light-primary">
                    Admin
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 text-sm font-semibold text-light-on-surface transition-colors hover:border-light-primary hover:bg-light-surface-variant"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-light-primary transition-colors hover:bg-light-surface-variant"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full bg-light-primary px-5 py-2 text-sm font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
              >
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-sm font-semibold text-light-on-surface transition-colors hover:border-light-primary md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls={navListId}
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            {isMenuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
            <span>Menu</span>
          </button>
        </div>

        {/* Mobile Drawer */}
        <nav
          id={navListId}
          aria-label="Mobile navigation"
          className={`${isMenuOpen ? 'flex' : 'hidden'} w-full flex-col gap-2 border-t border-light-outline-variant pt-3 md:hidden`}
        >
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className="nav-link rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            Events
          </NavLink>
          <NavLink
            to="/my-bookings"
            onClick={closeMenu}
            className="nav-link rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            My Bookings
          </NavLink>
          <NavLink
            to="/admin"
            onClick={closeMenu}
            className="nav-link rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            {user?.role === 'admin' ? 'Admin Dashboard' : 'Host Event'}
          </NavLink>

          <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-light-outline-variant pt-3">
            {isAuthenticated && user ? (
              <>
                <span className="inline-flex items-center gap-1.5 px-2 text-sm font-medium text-light-on-surface">
                  <UserIcon className="size-4 text-light-primary" aria-hidden="true" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-1.5 text-sm font-semibold text-light-on-surface"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="inline-flex flex-1 items-center justify-center rounded-full border border-light-outline-variant px-4 py-2 text-sm font-semibold text-light-primary"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="inline-flex flex-1 items-center justify-center rounded-full bg-light-primary px-4 py-2 text-sm font-semibold text-light-on-primary"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
