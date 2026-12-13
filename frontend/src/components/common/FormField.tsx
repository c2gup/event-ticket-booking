import type { InputHTMLAttributes, Ref } from 'react';
import { AlertCircle, type LucideIcon } from 'lucide-react';

interface FormFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'> {
  id: string;
  label: string;
  icon: LucideIcon;
  hint?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

export function FormField({
  id,
  label,
  icon: Icon,
  hint,
  error,
  ref,
  required,
  ...inputProps
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-xs font-semibold tracking-wide text-light-on-surface"
        >
          {label}
          {required && (
            <span className="ml-1 text-light-primary" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && (
          <span id={hintId} className="text-xs text-light-on-surface-variant">
            {hint}
          </span>
        )}
      </div>

      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-light-outline">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
        <input
          {...inputProps}
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`min-h-11 w-full rounded border bg-light-surface-container-lowest py-2.5 pr-4 pl-10 text-base text-light-on-surface placeholder:text-light-on-surface-variant/70 transition-colors focus:outline-none sm:text-sm ${
            error
              ? 'border-light-error bg-light-error-container/25 focus:border-light-error focus:ring-2 focus:ring-light-error/20'
              : 'border-light-outline-variant hover:border-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20'
          }`}
        />
      </div>

      {error && (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-xs font-medium text-light-error"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
