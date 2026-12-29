import { RowDataPacket } from 'mysql2';
import { maskIban } from '../helper/iban';
import { createToken, hashToken } from '../helper/token';
import { sendSignatureEmail } from './emailLogic';
import { getConnection, withTransaction } from './logicBase';
import {
  getMembership,
  isConfirmed,
  MembershipData,
  toMembershipData,
} from './membershipLogic';

export interface SignMembershipOptions {
  token: string;
  memberSignature: string;
  sepaSignature: string;
}

// All transactions here and in membershipLogic lock the membership before the
// request, so that they cannot block each other

// Asks a member who was added by an admin to sign. Returns false if there is
// nothing to sign or the last link is still valid.
export async function requestSignature(id: number): Promise<boolean> {
  const token = createToken();

  const member = await withTransaction(async (transaction) => {
    const [members] = await transaction.execute<RowDataPacket[]>(
      `SELECT email, firstName
      FROM membership
      WHERE id = ? AND memberSignature = '' AND ${isConfirmed}
      FOR UPDATE`,
      [id],
    );
    if (members.length === 0) return undefined;

    const [requests] = await transaction.execute<RowDataPacket[]>(
      `SELECT id
      FROM membership_signature_request
      WHERE id = ? AND expires > UTC_TIMESTAMP()
      FOR UPDATE`,
      [id],
    );
    if (requests.length > 0) return undefined;

    await transaction.execute(
      `REPLACE INTO membership_signature_request (id, tokenHash, expires)
      VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 7 DAY)`,
      [id, hashToken(token)],
    );

    return members[0];
  });

  if (!member) return false;

  try {
    await sendSignatureEmail(member.email, member.firstName, token);
  } catch (error) {
    // Otherwise the admin would have to wait 7 days for the next attempt
    await getConnection().execute(
      'DELETE FROM membership_signature_request WHERE tokenHash = ?',
      [hashToken(token)],
    );
    throw error;
  }

  return true;
}

async function findMembershipId(token: string): Promise<number | undefined> {
  const [rows] = await getConnection().execute<RowDataPacket[]>(
    `SELECT id
    FROM membership_signature_request
    WHERE tokenHash = ? AND expires > UTC_TIMESTAMP()`,
    [hashToken(token)],
  );

  return rows[0]?.id;
}

export async function hasSignatureRequest(token: string): Promise<boolean> {
  return (await findMembershipId(token)) !== undefined;
}

// Returns undefined if the token is unknown, expired or was already used
export async function getMembershipToSign(
  token: string,
): Promise<MembershipData | undefined> {
  const id = await findMembershipId(token);
  if (id === undefined) return undefined;

  const data = toMembershipData(await getMembership(id));

  return { ...data, iban: maskIban(data.iban) };
}

// Returns false if the token is unknown, expired or was already used
export async function signMembership(
  options: SignMembershipOptions,
): Promise<boolean> {
  const id = await findMembershipId(options.token);
  if (id === undefined) return false;

  return withTransaction(async (transaction) => {
    const [members] = await transaction.execute<RowDataPacket[]>(
      'SELECT id FROM membership WHERE id = ? FOR UPDATE',
      [id],
    );
    if (members.length === 0) return false;

    // The request may be gone by now, for example because an admin has changed
    // the data in the meantime
    const [requests] = await transaction.execute<RowDataPacket[]>(
      `SELECT id
      FROM membership_signature_request
      WHERE tokenHash = ? AND expires > UTC_TIMESTAMP()
      FOR UPDATE`,
      [hashToken(options.token)],
    );
    if (requests.length === 0) return false;

    // The date is printed next to the signatures
    await transaction.execute(
      `UPDATE membership
      SET memberSignature = ?, sepaSignature = ?, created = CURDATE()
      WHERE id = ?`,
      [options.memberSignature, options.sepaSignature, id],
    );
    await transaction.execute(
      'DELETE FROM membership_signature_request WHERE id = ?',
      [id],
    );
    // The email job sends the signed PDF
    await transaction.execute(
      'INSERT INTO membership_email (id, sent) VALUES (?, 0)',
      [id],
    );

    return true;
  });
}
