import { addDays } from 'date-fns';
import { format } from 'date-fns';
import { differenceInDays } from 'date-fns';

/** A short "Nov 12 – Nov 19 (7d)" label for a delivery window starting at `start`. */
export function formatDeliveryWindow(start: Date, days: number): string {
  const end = addDays(start, days);
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d')} (${differenceInDays(end, start)}d)`;
}
