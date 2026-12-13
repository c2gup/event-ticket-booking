import { UserPlus } from 'lucide-react';
import { PagePlaceholder } from '../components/common/PagePlaceholder';

export function RegisterPage() {
  return (
    <PagePlaceholder
      title="Create Account"
      description="This placeholder view is reserved for registering a new user account with name, email, and password."
      routePath="/register"
      backendIntegration="POST /api/auth/register"
      icon={UserPlus}
      quickLinks={[
        { to: '/login', label: 'Already have an account? Login' },
        { to: '/', label: 'Browse Events' },
      ]}
    />
  );
}
