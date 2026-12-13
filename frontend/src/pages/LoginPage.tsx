import { LogIn } from 'lucide-react';
import { PagePlaceholder } from '../components/common/PagePlaceholder';

export function LoginPage() {
  return (
    <PagePlaceholder
      title="Sign In"
      description="This placeholder view is reserved for user authentication with email and password, storing the issued JWT token for protected booking and admin actions."
      routePath="/login"
      backendIntegration="POST /api/auth/login"
      icon={LogIn}
      quickLinks={[
        { to: '/register', label: 'Create an Account' },
        { to: '/', label: 'Browse Events' },
      ]}
    />
  );
}
