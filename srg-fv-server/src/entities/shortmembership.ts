import { RowDataPacket } from 'mysql2';

export interface ShortMembership extends RowDataPacket {
  id: number;
  lastName: string;
  firstName: string;
  // 'requested' means that the member has a valid link to sign
  signatureStatus: 'signed' | 'requested' | 'missing';
}
