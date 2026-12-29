import { RowDataPacket } from 'mysql2';

// 'requested' means that the member has a valid link to sign
export type SignatureStatus = 'signed' | 'requested' | 'missing';

export interface ShortMembership extends RowDataPacket {
  id: number;
  lastName: string;
  firstName: string;
  signatureStatus: SignatureStatus;
}
