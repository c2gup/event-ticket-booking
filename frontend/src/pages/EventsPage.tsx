import { Calendar } from 'lucide-react';
import { PagePlaceholder } from '../components/common/PagePlaceholder';

export function EventsPage() {
  return (
    <PagePlaceholder
      title="Upcoming Events"
      description="This placeholder view is reserved for browsing upcoming events, searching by name, venue, category, date range, and price range, and booking event tickets."
      routePath="/"
      backendIntegration="GET /api/events · GET /api/events/search · POST /api/events/:id/book"
      icon={Calendar}
      quickLinks={[
        { to: '/my-bookings', label: 'View My Bookings' },
        { to: '/login', label: 'Sign In' },
      ]}
    />
  );
}
