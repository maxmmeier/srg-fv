import { ShortMembership } from '@srg-fv/srg-fv-contract/shortMembership';

// 'requested' means that the member has a valid link to sign
export type SignatureStatus = 'signed' | 'requested' | 'missing';

export type Member = ShortMembership & { signatureStatus: SignatureStatus };
