import { ShieldCheck } from 'lucide-react';
import { PagePlaceholder } from '../components/common/PagePlaceholder';

export function AdminPage() {
  return (
    <PagePlaceholder
      title="Admin Dashboard"
      description="This placeholder view is reserved for admin event management, including creating, updating, deleting events, and adding additional seats."
      routePath="/admin"
      backendIntegration="POST /api/events · PUT /api/events/:id · DELETE /api/events/:id · POST /api/events/:id/add-seats"
      icon={ShieldCheck}
      quickLinks={[
        { to: '/', label: 'Browse Events' },
        { to: '/login', label: 'Admin Login' },
      ]}
    />
  );
}
