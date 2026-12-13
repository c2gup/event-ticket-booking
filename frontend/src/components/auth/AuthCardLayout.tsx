import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AuthCardLayoutProps {
  title: string;
  subtitle: string;
  footerPrompt: string;
  footerLinkText: string;
  footerLinkTo: string;
  children: ReactNode;
}

export function AuthCardLayout({
  title,
  subtitle,
  footerPrompt,
  footerLinkText,
  footerLinkTo,
  children,
}: AuthCardLayoutProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center bg-light-surface px-4 py-10 sm:px-6 md:py-14">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-end">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-primary transition-colors hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Back to Events</span>
          </Link>
        </div>

        <div className="flex flex-col gap-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8">
          <header className="flex flex-col gap-1.5">
            <h1 className="font-headline text-3xl leading-tight font-semibold tracking-tight text-light-on-surface md:text-[34px] md:leading-[40px]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-light-on-surface-variant">
              {subtitle}
            </p>
          </header>

          {children}

          <footer className="border-t border-light-outline-variant pt-5 text-center">
            <p className="text-sm text-light-on-surface-variant">
              {footerPrompt}{' '}
              <Link
                to={footerLinkTo}
                className="ml-1 font-semibold text-light-primary transition-colors hover:underline"
              >
                {footerLinkText}
              </Link>
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
