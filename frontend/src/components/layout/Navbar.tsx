import { useId, useState } from 'react';
import { Calendar, LogIn, Menu, Ticket, TicketCheck, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Events', icon: Calendar, end: true },
  { to: '/my-bookings', label: 'My Bookings', icon: TicketCheck, end: false },
  { to: '/login', label: 'Login', icon: LogIn, end: false },
] as const;

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navListId = useId();

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="inline-flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-indigo-700"
        >
          <span className="inline-flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <Ticket className="size-5" aria-hidden="true" />
          </span>
          <span>Event Booking</span>
        </Link>

        <nav aria-label="Primary" className="contents md:block">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 md:hidden"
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

          <ul
            id={navListId}
            className={`${
              isMenuOpen ? 'flex' : 'hidden'
            } w-full flex-col gap-1.5 border-t border-slate-100 pt-3 md:flex md:w-auto md:flex-row md:items-center md:gap-2 md:border-t-0 md:pt-0`}
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={closeMenu}
                  className="nav-link inline-flex w-full items-center gap-2 rounded-lg border border-transparent px-3.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:w-auto"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
