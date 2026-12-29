import { getConnection, withTransaction } from './logicBase';
import { decrypt, encrypt } from '../helper/encryption';
import { formatIban } from '../helper/iban';
import { ShortMembership, SignatureStatus } from '../entities/shortmembership';
import { Membership } from '../entities/membership';
import { generateMembershipPdf } from '../helper/membershipPdfHelper';
import { decodeSignature } from '../helper/signature';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { Pool, PoolConnection } from 'mysql2/promise';
import { ApplyMembershipOptions } from '@srg-fv/srg-fv-contract/applyMembershipOptions';
import { ShortMembershipList } from '@srg-fv/srg-fv-contract/shortMembershipList';
import { MembershipPdf } from '@srg-fv/srg-fv-contract/membershipPdf';

// What admins can enter, the signatures only come from the application
export type MembershipData = Omit<
  ApplyMembershipOptions,
  'memberSignature' | 'sepaSignature'
>;

// What saving a member can destroy: the signatures or the open link to sign
export type SignatureLoss = 'signatures' | 'request';

const itemsPerPage = 15;

// Applications without a confirmed email address are not members yet
export const isConfirmed = `
  NOT EXISTS (
    SELECT 1
    FROM membership_confirmation c
    WHERE c.id = membership.id
  )`;

const signatureStatus = `
  CASE
    WHEN memberSignature <> '' THEN 'signed'
    WHEN EXISTS (
      SELECT 1
      FROM membership_signature_request r
      WHERE r.id = membership.id AND r.expires > UTC_TIMESTAMP()
    ) THEN 'requested'
    ELSE 'missing'
  END`;

// Returns the id of the new membership
async function insertMembership(
  connection: Pool | PoolConnection,
  options: ApplyMembershipOptions,
): Promise<number> {
  const sql = `
    insert into membership 
    (lastName,
    firstName,
    email,
    dateOfBirth,
    street,
    zip,
    city,
    memberSignature,
    isMemberNotAccountHolder,
    lastNameSepa,
    firstNameSepa,
    streetSepa,
    zipSepa,
    citySepa,
    bank, 
    bic, 
    iban, 
    mandate, 
    sepaSignature) 
    VALUES 
    (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  const values = [
    options.lastName,
    options.firstName,
    options.email,
    options.dateOfBirth,
    options.street,
    options.zip,
    options.city,
    options.memberSignature,
    options.isMemberNotAccountHolder,
    options.lastNameSepa ?? null,
    options.firstNameSepa ?? null,
    options.streetSepa ?? null,
    options.zipSepa ?? null,
    options.citySepa ?? null,
    options.bank,
    encrypt(options.bic),
    encrypt(options.iban),
    options.mandate,
    options.sepaSignature,
  ];

  const [result] = await connection.execute<ResultSetHeader>(sql, values);

  return result.insertId;
}

export async function addMembership(options: ApplyMembershipOptions) {
  const sql = `
    insert into membership_confirmation
    (id, expires)
    VALUES
    (?, UTC_TIMESTAMP() + INTERVAL 7 DAY)
  `;

  await withTransaction(async (transaction) => {
    const id = await insertMembership(transaction, options);
    await transaction.execute(sql, [id]);
  });
}

// For members added by an admin. They count as confirmed right away and get no
// emails, because those are only sent for entries in the other two tables.
export async function createMembership(data: MembershipData) {
  await insertMembership(getConnection(), {
    ...data,
    memberSignature: '',
    sepaSignature: '',
  });
}

export async function getMemberships(
  page: number,
  search: string,
): Promise<ShortMembershipList> {
  const connection = getConnection();

  const sql = `
    SELECT id, lastName, firstName, ${signatureStatus} AS signatureStatus
    FROM membership
    WHERE (? or firstName like ? or lastName like ?) AND ${isConfirmed}
    ORDER BY lastName, firstName, id
    LIMIT ? OFFSET ?`;

  const offset = (page - 1) * itemsPerPage;

  const [rows] = await connection.execute<ShortMembership[]>(sql, [
    !search,
    `%${search}%`,
    `%${search}%`,
    itemsPerPage.toString(),
    offset.toString(),
  ]);

  const sql2 = `
    SELECT COUNT(*) as "count"
    FROM membership
    WHERE (? or firstName like ? or lastName like ?) AND ${isConfirmed}
  `;

  const [rows2] = await connection.execute<RowDataPacket[]>(sql2, [
    !search,
    `%${search}%`,
    `%${search}%`,
  ]);

  return {
    memberships: rows,
    currentPage: page,
    maxPage: Math.ceil(rows2[0]['count'] / itemsPerPage),
  } as ShortMembershipList;
}

export async function getMembership(
  id: number,
): Promise<Membership & { signatureStatus: SignatureStatus }> {
  const connection = getConnection();

  // The column is spelled isMemberNotAccountholder in the database
  const sql = `
    SELECT *, isMemberNotAccountHolder AS isMemberNotAccountHolder,
      ${signatureStatus} AS signatureStatus
    FROM membership
    WHERE id = ?`;

  const [rows] = await connection.execute<
    (Membership & { signatureStatus: SignatureStatus })[]
  >(sql, [id]);
  const membership = rows[0];

  if (!membership) {
    throw new Error(`Membership ${id} not found`);
  }

  return decryptMembership(membership);
}

function decryptMembership<T extends Membership>(membership: T): T {
  return {
    ...membership,
    iban: decrypt(membership.iban),
    bic: decrypt(membership.bic),
  };
}

// Leaves out the signatures
export function toMembershipData(membership: Membership): MembershipData {
  return {
    lastName: membership.lastName,
    firstName: membership.firstName,
    email: membership.email,
    dateOfBirth: new Date(membership.dateOfBirth).toISOString().slice(0, 10),
    street: membership.street,
    zip: membership.zip,
    city: membership.city,
    isMemberNotAccountHolder: Boolean(membership.isMemberNotAccountHolder),
    lastNameSepa: membership.lastNameSepa,
    firstNameSepa: membership.firstNameSepa,
    streetSepa: membership.streetSepa,
    zipSepa: membership.zipSepa,
    citySepa: membership.citySepa,
    bank: membership.bank,
    bic: membership.bic,
    iban: membership.iban,
    mandate: membership.mandate,
  };
}

// Members added by an admin have no signatures until they sign online
function decodeOptionalSignature(value: string): Buffer | undefined {
  return value === '' ? undefined : decodeSignature(value);
}

export async function getPdf(membership: Membership): Promise<MembershipPdf> {
  return generateMembershipPdf(membership, {
    member: decodeOptionalSignature(membership.memberSignature),
    sepa: decodeOptionalSignature(membership.sepaSignature),
  });
}

// Ignores spaces around the values, like the form does
function toComparable(values: unknown[]): string {
  return JSON.stringify(values, (_, value) =>
    typeof value === 'string' ? value.trim() : value,
  );
}

// What the account holder agrees to by signing the SEPA mandate. The address is
// left out, so that a typo or a move does not require new signatures.
// The app warns the admin with the same rules, see mandate.ts there.
function getMandate(data: MembershipData): string {
  const [lastName, firstName] = data.isMemberNotAccountHolder
    ? [data.lastNameSepa, data.firstNameSepa]
    : [data.lastName, data.firstName];

  return toComparable([
    lastName,
    firstName,
    data.bank,
    data.bic,
    formatIban(data.iban),
    data.mandate,
  ]);
}

// Everything the member sees before signing. The app warns the admin with the
// same rules, see mandate.ts there.
function getSignedData(data: MembershipData): string {
  return toComparable([
    getMandate(data),
    data.lastName,
    data.firstName,
    data.email,
    data.dateOfBirth,
    data.street,
    data.zip,
    data.city,
    data.isMemberNotAccountHolder,
    // Not shown and not used without a different account holder
    ...(data.isMemberNotAccountHolder
      ? [data.streetSepa, data.zipSepa, data.citySepa]
      : []),
  ]);
}

// An open signature link becomes invalid if the data has changed, so that nobody
// signs something else than what they were shown. Existing signatures are deleted
// if they were given for a different mandate. Nothing is saved if the admin has
// not been warned about this: the member may have signed, or another admin may
// have requested the signatures, while the admin was editing.
export async function updateMembership(
  id: number,
  options: MembershipData,
  warnedAbout: SignatureLoss | undefined,
): Promise<'updated' | 'notFound' | 'notWarned'> {
  const sql = `
    UPDATE membership
    SET lastName = ?,
      firstName = ?,
      email = ?,
      dateOfBirth = ?,
      street = ?,
      zip = ?,
      city = ?,
      isMemberNotAccountHolder = ?,
      lastNameSepa = ?,
      firstNameSepa = ?,
      streetSepa = ?,
      zipSepa = ?,
      citySepa = ?,
      bank = ?,
      bic = ?,
      iban = ?,
      mandate = ?
    WHERE id = ?`;

  const values = [
    options.lastName,
    options.firstName,
    options.email,
    options.dateOfBirth,
    options.street,
    options.zip,
    options.city,
    options.isMemberNotAccountHolder,
    options.lastNameSepa ?? null,
    options.firstNameSepa ?? null,
    options.streetSepa ?? null,
    options.zipSepa ?? null,
    options.citySepa ?? null,
    options.bank,
    encrypt(options.bic),
    encrypt(options.iban),
    options.mandate,
    id,
  ];

  return withTransaction(async (transaction) => {
    const [rows] = await transaction.execute<Membership[]>(
      `SELECT *, isMemberNotAccountHolder AS isMemberNotAccountHolder
      FROM membership
      WHERE id = ? AND ${isConfirmed}
      FOR UPDATE`,
      [id],
    );
    if (rows.length === 0) return 'notFound';

    const previous = toMembershipData(decryptMembership(rows[0]));
    const isNewMandate = getMandate(previous) !== getMandate(options);
    const isNewData = getSignedData(previous) !== getSignedData(options);
    const isSigned = rows[0].memberSignature !== '';

    const [requests] = await transaction.execute<RowDataPacket[]>(
      `SELECT id
      FROM membership_signature_request
      WHERE id = ? AND expires > UTC_TIMESTAMP()
      FOR UPDATE`,
      [id],
    );

    let loss: SignatureLoss | undefined;
    if (isSigned && isNewMandate) loss = 'signatures';
    else if (!isSigned && isNewData && requests.length > 0) loss = 'request';

    if (loss && loss !== warnedAbout) return 'notWarned';

    await transaction.execute(sql, values);

    if (isNewData) {
      await transaction.execute(
        'DELETE FROM membership_signature_request WHERE id = ?',
        [id],
      );
    }

    if (isNewMandate) {
      await transaction.execute(
        `UPDATE membership
        SET memberSignature = '', sepaSignature = ''
        WHERE id = ?`,
        [id],
      );
      // Signing again adds a new entry, which sends the new PDF
      await transaction.execute('DELETE FROM membership_email WHERE id = ?', [
        id,
      ]);
    }

    return 'updated';
  });
}

export async function deleteMembership(id: number) {
  await withTransaction(async (transaction) => {
    await transaction.execute(
      'SELECT id FROM membership WHERE id = ? FOR UPDATE',
      [id],
    );
    // Explicitly, so this works with and without ON DELETE CASCADE
    await transaction.execute(
      'DELETE FROM membership_signature_request WHERE id = ?',
      [id],
    );
    await transaction.execute('DELETE FROM membership_email WHERE id = ?', [
      id,
    ]);
    await transaction.execute('DELETE FROM membership WHERE id = ?', [id]);
  });
}
