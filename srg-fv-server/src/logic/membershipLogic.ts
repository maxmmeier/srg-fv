import { getConnection, withTransaction } from './logicBase';
import { decrypt, encrypt } from '../helper/encryption';
import { ShortMembership } from '../entities/shortmembership';
import { Membership } from '../entities/membership';
import { generateMembershipPdf } from '../helper/membershipPdfHelper';
import { decodeSignature } from '../helper/signature';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { ApplyMembershipOptions } from '@srg-fv/srg-fv-contract/applyMembershipOptions';
import { ShortMembershipList } from '@srg-fv/srg-fv-contract/shortMembershipList';
import { MembershipPdf } from '@srg-fv/srg-fv-contract/membershipPdf';

// The signatures stay as they were given in the application
export type UpdateMembershipOptions = Omit<
  ApplyMembershipOptions,
  'memberSignature' | 'sepaSignature'
>;

const itemsPerPage = 15;

// Applications without a confirmed email address are not members yet
const isConfirmed = `
  NOT EXISTS (
    SELECT 1
    FROM membership_confirmation c
    WHERE c.id = membership.id
  )`;

export async function addMembership(options: ApplyMembershipOptions) {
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

  const sql2 = `
    insert into membership_confirmation
    (id, expires)
    VALUES
    (?, UTC_TIMESTAMP() + INTERVAL 7 DAY)
  `;

  await withTransaction(async (transaction) => {
    const [result] = await transaction.execute<ResultSetHeader>(sql, values);
    await transaction.execute(sql2, [result.insertId]);
  });
}

export async function getMemberships(
  page: number,
  search: string,
): Promise<ShortMembershipList> {
  const connection = getConnection();

  const sql = `
    SELECT id, lastName, firstName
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

export async function getMembership(id: number): Promise<Membership> {
  const connection = getConnection();

  // The column is spelled isMemberNotAccountholder in the database
  const sql = `
    SELECT *, isMemberNotAccountHolder AS isMemberNotAccountHolder
    FROM membership
    WHERE id = ?`;

  const [rows] = await connection.execute<Membership[]>(sql, [id]);
  const membership = rows[0];

  if (!membership) {
    throw new Error(`Membership ${id} not found`);
  }

  return {
    ...membership,
    iban: decrypt(membership.iban),
    bic: decrypt(membership.bic),
  };
}

export async function getPdf(membership: Membership): Promise<MembershipPdf> {
  return generateMembershipPdf(membership, {
    member: decodeSignature(membership.memberSignature),
    sepa: decodeSignature(membership.sepaSignature),
  });
}

// Returns false if there is no such member
export async function updateMembership(
  id: number,
  options: UpdateMembershipOptions,
): Promise<boolean> {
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
    WHERE id = ? AND ${isConfirmed}`;

  const [result] = await getConnection().execute<ResultSetHeader>(sql, [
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
  ]);

  return result.affectedRows > 0;
}

export async function deleteMembership(id: number) {
  await withTransaction(async (transaction) => {
    await transaction.execute('DELETE FROM membership_email WHERE id = ?', [
      id,
    ]);
    await transaction.execute('DELETE FROM membership WHERE id = ?', [id]);
  });
}
