import { useRef } from 'react';
import { Calendar, Clock } from 'lucide-react';

interface EventDateTimeFieldsProps {
  dateId: string;
  timeId: string;
  dateValue: string;
  timeValue: string;
  onDateChange: (nextDate: string) => void;
  onTimeChange: (nextTime: string) => void;
  disabled?: boolean;
  minDate?: string;
}

const openNativePicker = (input: HTMLInputElement | null) => {
  if (!input || input.disabled) return;
  input.focus();
  try {
    input.showPicker?.();
  } catch {
    // Fallback cleanly when the browser blocks or omits showPicker().
  }
};

export function EventDateTimeFields({
  dateId,
  timeId,
  dateValue,
  timeValue,
  onDateChange,
  onTimeChange,
  disabled = false,
  minDate,
}: EventDateTimeFieldsProps) {
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={dateId}
          className="text-xs font-semibold text-light-on-surface"
        >
          Event date
        </label>
        <div className="relative flex items-center">
          <input
            ref={dateRef}
            id={dateId}
            type="date"
            required
            min={minDate}
            disabled={disabled}
            value={dateValue}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest py-2.5 pr-10 pl-3.5 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => openNativePicker(dateRef.current)}
            aria-label="Open calendar picker"
            className="absolute right-1.5 inline-flex size-7 items-center justify-center rounded text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-primary disabled:opacity-40"
          >
            <Calendar className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={timeId}
          className="text-xs font-semibold text-light-on-surface"
        >
          Start time
        </label>
        <div className="relative flex items-center">
          <input
            ref={timeRef}
            id={timeId}
            type="time"
            required
            disabled={disabled}
            value={timeValue}
            onChange={(e) => onTimeChange(e.target.value)}
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest py-2.5 pr-10 pl-3.5 text-sm text-light-on-surface focus:border-light-primary focus:outline-none"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => openNativePicker(timeRef.current)}
            aria-label="Open time picker"
            className="absolute right-1.5 inline-flex size-7 items-center justify-center rounded text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-primary disabled:opacity-40"
          >
            <Clock className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
