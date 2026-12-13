import { TicketCheck } from 'lucide-react';
import { PagePlaceholder } from '../components/common/PagePlaceholder';

export function MyBookingsPage() {
  return (
    <PagePlaceholder
      title="My Bookings"
      description="This placeholder view is reserved for authenticated users to view their confirmed and cancelled bookings and cancel eligible upcoming bookings."
      routePath="/my-bookings"
      backendIntegration="GET /api/bookings/me · POST /api/bookings/:id/cancel"
      icon={TicketCheck}
      quickLinks={[
        { to: '/', label: 'Browse Events' },
        { to: '/login', label: 'Sign In' },
      ]}
    />
  );
}
