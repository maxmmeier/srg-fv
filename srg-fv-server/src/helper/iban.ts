// DE89-3704-0044-0532-0130-00 -> DE89 3704 0044 0532 0130 00
export function formatIban(iban: string): string {
  // The validation ignores the same characters
  const compact = iban.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();

  return compact.match(/.{1,4}/g)?.join(' ') ?? '';
}

// DE89 3704 0044 0532 0130 00 -> DE** **** **** **** **30 00
export function maskIban(iban: string): string {
  const compact = iban.replace(/\s/g, '');
  const masked =
    compact.slice(0, 2) +
    '*'.repeat(Math.max(compact.length - 6, 0)) +
    compact.slice(-4);

  return masked.match(/.{1,4}/g)?.join(' ') ?? '';
}
