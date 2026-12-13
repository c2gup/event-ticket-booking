import { Compass } from 'lucide-react';
import { PagePlaceholder } from '../components/common/PagePlaceholder';

export function NotFoundPage() {
  return (
    <PagePlaceholder
      title="Page Not Found"
      description="The route you requested does not exist in this application."
      routePath="*"
      backendIntegration="N/A — Client-side route fallback"
      icon={Compass}
      quickLinks={[{ to: '/', label: 'Return to Events' }]}
    />
  );
}
