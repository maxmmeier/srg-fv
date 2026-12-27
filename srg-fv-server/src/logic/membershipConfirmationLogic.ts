import { createHash, randomBytes } from 'crypto';
import { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getConnection, withTransaction } from './logicBase';

const maxPendingPerEmail = 3;

export interface PendingConfirmation extends RowDataPacket {
  id: number;
  email: string;
}

// Only the hash is stored, so the database alone cannot confirm anything
function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function getUnsentConfirmations(
  excludedIds: number[] = [],
): Promise<PendingConfirmation[]> {
  const exclusion = excludedIds.length
    ? `AND c.id NOT IN (${excludedIds.map(() => '?').join(', ')})`
    : '';

  const sql = `
    SELECT c.id, m.email
    FROM membership_confirmation c
    JOIN membership m ON m.id = c.id
    WHERE c.sent = 0 ${exclusion}
    ORDER BY c.id
    LIMIT 5
  `;

  const [rows] = await getConnection().execute<PendingConfirmation[]>(
    sql,
    excludedIds,
  );

  return rows;
}

export async function createConfirmationToken(id: number): Promise<string> {
  const token = randomBytes(32).toString('base64url');

  await getConnection().execute(
    'UPDATE membership_confirmation SET tokenHash = ? WHERE id = ?',
    [hashToken(token), id],
  );

  return token;
}

// The applicant has 7 days from the moment the email went out
export async function markConfirmationSent(id: number): Promise<void> {
  await getConnection().execute(
    `UPDATE membership_confirmation
    SET sent = 1, expires = UTC_TIMESTAMP() + INTERVAL 7 DAY
    WHERE id = ?`,
    [id],
  );
}

// Limits how many emails the form can send to somebody else's address
export async function hasTooManyPendingApplications(
  email: string,
): Promise<boolean> {
  const [rows] = await getConnection().execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS count
    FROM membership_confirmation c
    JOIN membership m ON m.id = c.id
    WHERE m.email = ?`,
    [email],
  );

  return rows[0].count >= maxPendingPerEmail;
}

// Returns false if the token is unknown, expired or was already used
export async function confirmMembership(token: string): Promise<boolean> {
  return withTransaction(async (transaction) => {
    const [rows] = await transaction.execute<RowDataPacket[]>(
      `SELECT id
      FROM membership_confirmation
      WHERE tokenHash = ? AND expires > UTC_TIMESTAMP()
      FOR UPDATE`,
      [hashToken(token)],
    );

    if (rows.length === 0) return false;

    const { id } = rows[0];
    await transaction.execute(
      'INSERT INTO membership_email (id, sent) VALUES (?, 0)',
      [id],
    );
    await transaction.execute(
      'DELETE FROM membership_confirmation WHERE id = ?',
      [id],
    );

    return true;
  });
}

// Keeps applications whose confirmation email has not been sent yet
export async function deleteExpiredApplications(): Promise<number> {
  const [result] = await getConnection().execute<ResultSetHeader>(`
    DELETE m
    FROM membership m
    JOIN membership_confirmation c ON c.id = m.id
    WHERE c.sent = 1 AND c.expires <= UTC_TIMESTAMP()`);

  return result.affectedRows;
}
