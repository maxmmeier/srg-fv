import { ShortMembership } from '@srg-fv/srg-fv-contract/shortMembership';

// 'requested' means that the member has a valid link to sign
export type SignatureStatus = 'signed' | 'requested' | 'missing';

// What saving a member can destroy: the signatures or the open link to sign
export type SignatureLoss = 'signatures' | 'request';

export type Member = ShortMembership & { signatureStatus: SignatureStatus };
