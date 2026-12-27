import { isValid } from 'iban';

export function formatIban(input: string) {
  // isValid ignores the same characters
  input = input.replace(/[^a-zA-Z0-9]/g, '');
  const subs = input.match(/.{1,4}/g);

  return subs?.join(' ').toUpperCase() ?? '';
}

export function validateIban(input: string) {
  return isValid(input);
}
