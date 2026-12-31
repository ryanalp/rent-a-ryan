import crypto from 'node:crypto';

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoids ambiguous 0/O/1/I

export function generateBookingReference(): string {
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += REF_ALPHABET[bytes[i]! % REF_ALPHABET.length];
  }
  return `RR-2027-${suffix}`;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function formatPKRServer(amount: number): string {
  return 'PKR ' + amount.toLocaleString('en-US');
}

export function buildAdminCustomerWhatsAppLink(params: {
  customerPhone: string;
  guestName: string;
  bookingReference: string;
  dateLabel: string;
  startTimeLabel: string;
  location?: string | null;
}): string {
  const digits = normalizePhoneDigits(params.customerPhone);
  const message = [
    `Hey ${params.guestName}! Confirming your Rent Ryan 2027 booking ${params.bookingReference}.`,
    `When: ${params.dateLabel} · ${params.startTimeLabel}`,
    params.location ? `Spot: ${params.location}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildAdminCustomerEmailLink(params: {
  email?: string | null;
  guestName: string;
  bookingReference: string;
  dateLabel: string;
  startTimeLabel: string;
}): string | null {
  if (!params.email || !params.email.trim()) return null;
  const subject = encodeURIComponent(`Rent Ryan 2027 Booking ${params.bookingReference}`);
  const body = encodeURIComponent(
    `Hey ${params.guestName},\n\nConfirming your Rent Ryan 2027 booking (${params.bookingReference}) for ${params.dateLabel} at ${params.startTimeLabel}.\n\nSee you there,\nRyan`
  );
  return `mailto:${params.email.trim()}?subject=${subject}&body=${body}`;
}
