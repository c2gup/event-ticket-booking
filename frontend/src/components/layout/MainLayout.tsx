import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { checkHealth } from '../../api/health.api';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export type ApiHealthStatus = 'checking' | 'ready' | 'offline';

export function MainLayout() {
  const [apiStatus, setApiStatus] = useState<ApiHealthStatus>('checking');

  useEffect(() => {
    let isMounted = true;

    checkHealth()
      .then((res) => {
        if (isMounted) {
          setApiStatus(res.success ? 'ready' : 'offline');
        }
      })
      .catch(() => {
        if (isMounted) {
          setApiStatus('offline');
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-light-surface text-light-on-surface">
      <Navbar apiStatus={apiStatus} />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Footer apiStatus={apiStatus} />
    </div>
  );
}
