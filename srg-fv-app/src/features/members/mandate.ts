import { formatIban } from '../apply/Iban';
import { MembershipData } from '../apply/membershipSchema';
import { SignatureLoss, SignatureStatus } from './types';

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

// Same rules as getSignedData on the server, which cancels an open signature
// request if any of this changes
function getSignedData(data: MembershipData): string {
  return JSON.stringify([
    getMandate(data),
    data.lastName.trim(),
    data.firstName.trim(),
    data.email.trim(),
    data.dateOfBirth,
    data.street.trim(),
    data.zip.trim(),
    data.city.trim(),
    data.isMemberNotAccountHolder,
    ...(data.isMemberNotAccountHolder
      ? [data.streetSepa?.trim(), data.zipSepa?.trim(), data.citySepa?.trim()]
      : []),
  ]);
}

// The server rejects the change if the user was not warned about the loss
export function getSignatureLoss(
  status: SignatureStatus,
  previous: MembershipData,
  current: MembershipData,
): SignatureLoss | undefined {
  if (status === 'signed' && getMandate(previous) !== getMandate(current)) {
    return 'signatures';
  }
  if (
    status === 'requested' &&
    getSignedData(previous) !== getSignedData(current)
  ) {
    return 'request';
  }
  return undefined;
}
