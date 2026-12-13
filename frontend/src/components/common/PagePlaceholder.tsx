import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface QuickLinkItem {
  to: string;
  label: string;
}

interface PagePlaceholderProps {
  title: string;
  description: string;
  routePath: string;
  backendIntegration: string;
  icon: LucideIcon;
  quickLinks?: QuickLinkItem[];
}

export function PagePlaceholder({
  title,
  description,
  routePath,
  backendIntegration,
  icon: Icon,
  quickLinks = [],
}: PagePlaceholderProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-4">
            <div className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Icon className="size-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Route Placeholder &middot; {routePath}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {title}
              </h1>
            </div>
          </div>

          <p className="text-base leading-relaxed text-slate-600">{description}</p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">
              Planned Backend API:{' '}
            </span>
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-indigo-700">
              {backendIntegration}
            </code>
          </div>

          {quickLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {quickLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
