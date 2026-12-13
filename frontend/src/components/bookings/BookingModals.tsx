import { useState } from 'react';
import { CalendarX2, Loader2, QrCode, X } from 'lucide-react';
import { parseApiError } from '../../api/api-error';
import { cancelBooking } from '../../api/bookings.api';
import type { PopulatedBooking } from '../../types';
import {
  formatEventDate,
  formatTicketPrice,
} from '../../utils/event-formatters';
import { FormAlert } from '../common/FormAlert';
import { ModalDialog } from '../common/ModalDialog';

export function TicketPassModal({
  booking,
  holderName,
  onClose,
}: {
  booking: PopulatedBooking | null;
  holderName: string;
  onClose: () => void;
}) {
  const event = booking?.event ?? null;
  const code = event?.eventCode ?? booking?._id.slice(-6).toUpperCase() ?? '';

  return (
    <ModalDialog
      open={Boolean(booking && event)}
      onClose={onClose}
      labelledBy="ticket-modal-title"
      maxWidthClass="max-w-md"
    >
      {booking && event && (
        <div className="flex flex-col overflow-hidden">
          <header className="flex items-start justify-between gap-4 bg-light-primary p-6 text-light-on-primary">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-xs opacity-90">{code}</span>
              <h3
                id="ticket-modal-title"
                className="font-headline text-2xl font-semibold"
              >
                {event.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ticket pass"
              className="inline-flex size-8 items-center justify-center rounded-full text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              <X className="size-4.5" aria-hidden="true" />
            </button>
          </header>

          <div className="flex flex-col gap-4 p-6">
            <div className="grid grid-cols-2 gap-4 rounded-lg bg-light-surface-container-low p-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Date &amp; Time
                </span>
                <span className="font-mono text-xs text-light-on-surface tabular-nums">
                  {formatEventDate(event.date)}
                </span>
              </div>

              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Seats
                </span>
                <span className="text-sm font-semibold text-light-primary tabular-nums">
                  {booking.tickets}{' '}
                  {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                </span>
              </div>

              <div className="col-span-2 flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Venue
                </span>
                <span className="text-sm text-light-on-surface">
                  {event.venue}
                </span>
              </div>

              <div className="col-span-2 flex items-center justify-between border-t border-light-outline-variant pt-2">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Total Paid
                </span>
                <span className="text-sm font-semibold text-light-on-surface tabular-nums">
                  {formatTicketPrice(booking.totalPrice)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-dashed border-light-outline-variant p-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-light-on-surface-variant">
                  Ticket Holder
                </span>
                <span className="text-base font-semibold text-light-on-surface">
                  {holderName}
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant">
                  Pass #{booking._id.slice(-8).toUpperCase()}
                </span>
              </div>
              <QrCode
                className="size-12 text-light-on-surface"
                aria-hidden="true"
              />
            </div>
          </div>

          <footer className="flex justify-end px-6 pb-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-light-primary px-5 py-2 text-xs font-semibold text-light-on-primary transition-colors hover:bg-light-primary-container"
            >
              Done
            </button>
          </footer>
        </div>
      )}
    </ModalDialog>
  );
}

function CancelBookingBody({
  booking,
  isSubmitting,
  setIsSubmitting,
  onClose,
  onSuccess,
}: {
  booking: PopulatedBooking;
  isSubmitting: boolean;
  setIsSubmitting: (next: boolean) => void;
  onClose: () => void;
  onSuccess: (booking: PopulatedBooking) => void;
}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (isSubmitting) return;

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await cancelBooking(booking._id);
      onSuccess(booking);
    } catch (error) {
      setErrorMessage(parseApiError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <header className="flex items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-light-error-container text-light-on-error-container">
          <CalendarX2 className="size-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h3
            id="cancel-modal-title"
            className="font-headline text-2xl font-semibold text-light-on-surface"
          >
            Cancel Booking
          </h3>
          <p className="text-sm text-light-on-surface-variant">
            Cancel your {booking.tickets}-seat reservation
            {booking.event ? ` for "${booking.event.name}"` : ''}? Seats will
            be released back to the event immediately.
          </p>
        </div>
      </header>

      {errorMessage && <FormAlert message={errorMessage} />}

      <footer className="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2 text-xs font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
        >
          Keep Tickets
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-full bg-light-error px-5 py-2 text-xs font-semibold text-light-on-error transition-opacity hover:opacity-90 disabled:opacity-70"
        >
          {isSubmitting && (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          )}
          <span>Confirm Cancellation</span>
        </button>
      </footer>
    </div>
  );
}

export function CancelBookingModal({
  booking,
  onClose,
  onSuccess,
}: {
  booking: PopulatedBooking | null;
  onClose: () => void;
  onSuccess: (booking: PopulatedBooking) => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <ModalDialog
      open={Boolean(booking)}
      onClose={onClose}
      labelledBy="cancel-modal-title"
      preventClose={isSubmitting}
      maxWidthClass="max-w-md"
    >
      {booking && (
        <CancelBookingBody
          key={booking._id}
          booking={booking}
          isSubmitting={isSubmitting}
          setIsSubmitting={setIsSubmitting}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </ModalDialog>
  );
}
