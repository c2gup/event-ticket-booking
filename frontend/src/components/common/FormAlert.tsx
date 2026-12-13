import { AlertCircle } from 'lucide-react';

interface FormAlertProps {
  message: string;
}

export function FormAlert({ message }: FormAlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded border border-light-error/30 bg-light-error-container/55 px-4 py-3 text-sm text-light-on-error-container"
    >
      <AlertCircle className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
      <p className="leading-snug font-medium">{message}</p>
    </div>
  );
}
