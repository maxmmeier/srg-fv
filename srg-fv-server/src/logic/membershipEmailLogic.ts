import { MembershipEmail } from '../entities/membershipEmail';
import { getConnection } from './logicBase';

export async function getAllMembershipsWithUnsetEmails(
  excludedIds: number[] = [],
): Promise<MembershipEmail[]> {
  const connection = getConnection();

  const exclusion = excludedIds.length
    ? `AND id NOT IN (${excludedIds.map(() => '?').join(', ')})`
    : '';

  const sql = `
    SELECT id, sent
    FROM membership_email
    WHERE sent = 0 ${exclusion}
    ORDER BY id
    LIMIT 5
  `;

  const [rows] = await connection.execute<MembershipEmail[]>(sql, excludedIds);

  return rows;
}

export async function confirmEmailSent(id: number): Promise<void> {
  const connection = getConnection();

  const sql = `
    UPDATE membership_email
    SET sent = 1
    WHERE id = ?
  `;

  const values = [id];

  await connection.execute(sql, values);
}
