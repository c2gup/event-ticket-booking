import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

const FOOTER_LINKS = [
  { to: '/', label: 'Events' },
  { to: '/my-bookings', label: 'My Bookings' },
  { to: '/login', label: 'Login' },
  { to: '/register', label: 'Register' },
  { to: '/admin', label: 'Admin' },
] as const;

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Ticket className="size-4 text-indigo-600" aria-hidden="true" />
          <span className="font-semibold text-slate-900">Event Booking</span>
          <span aria-hidden="true">&middot;</span>
          <span>&copy; {currentYear} Event Ticket Booking System</span>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
            {FOOTER_LINKS.map(({ to, label }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="rounded-sm transition-colors hover:text-indigo-700"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
