import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { user, isAuthenticated } = useAuth();

  return (
    <footer className="mt-auto border-t border-light-outline-variant bg-light-surface-container-low">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Ticket className="size-5 text-light-primary" aria-hidden="true" />
          <span className="font-headline text-lg font-semibold text-light-on-surface">
            Encore
          </span>
          <span className="ml-2 text-xs text-light-on-surface-variant">
            &copy; {currentYear} Encore Ticketing
          </span>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <Link
            to="/"
            className="text-xs font-medium text-light-on-surface-variant transition-colors hover:text-light-on-surface"
          >
            Upcoming Events
          </Link>
          {isAuthenticated && (
            <Link
              to="/my-bookings"
              className="text-xs font-medium text-light-on-surface-variant transition-colors hover:text-light-on-surface"
            >
              My Bookings
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="text-xs font-medium text-light-on-surface-variant transition-colors hover:text-light-on-surface"
            >
              Admin Dashboard
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
