import { useState, type InputHTMLAttributes, type Ref } from 'react';
import { AlertCircle, Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'id' | 'type' | 'className'
  > {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

export function PasswordField({
  id,
  label,
  hint,
  error,
  ref,
  required,
  ...inputProps
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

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

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-light-outline">
          <Lock className="size-4.5" aria-hidden="true" />
        </span>
        <input
          {...inputProps}
          ref={ref}
          id={id}
          type={isVisible ? 'text' : 'password'}
          required={required}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`min-h-11 w-full rounded border bg-light-surface-container-lowest py-2.5 pr-11 pl-10 text-base text-light-on-surface placeholder:text-light-on-surface-variant/70 transition-colors focus:outline-none sm:text-sm ${
            error
              ? 'border-light-error bg-light-error-container/25 focus:border-light-error focus:ring-2 focus:ring-light-error/20'
              : 'border-light-outline-variant hover:border-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20'
          }`}
        />
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-pressed={isVisible}
          aria-label={
            isVisible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          className="absolute right-1.5 inline-flex size-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-on-surface"
        >
          {isVisible ? (
            <EyeOff className="size-4.5" aria-hidden="true" />
          ) : (
            <Eye className="size-4.5" aria-hidden="true" />
          )}
        </button>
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
