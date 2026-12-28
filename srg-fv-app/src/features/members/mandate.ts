import { formatIban } from '../apply/Iban';
import { MembershipData } from '../apply/membershipSchema';

// Same rules as getMandate on the server, which deletes the signatures if any
// of this changes
function getMandate(data: MembershipData): string {
  const [lastName, firstName] = data.isMemberNotAccountHolder
    ? [data.lastNameSepa, data.firstNameSepa]
    : [data.lastName, data.firstName];

  return JSON.stringify([
    lastName?.trim(),
    firstName?.trim(),
    data.bank.trim(),
    data.bic.trim(),
    formatIban(data.iban),
    data.mandate.trim(),
  ]);
}

export function hasMandateChanged(
  previous: MembershipData,
  current: MembershipData,
): boolean {
  return getMandate(previous) !== getMandate(current);
}
