import { maskIban } from '../helper/iban';
import { sendConfirmationEmail, sendEmail } from '../logic/emailLogic';
import {
  createConfirmationToken,
  deleteExpiredApplications,
  getUnsentConfirmations,
  markConfirmationSent,
} from '../logic/membershipConfirmationLogic';
import {
  confirmEmailSent,
  getAllMembershipsWithUnsetEmails,
} from '../logic/membershipEmailLogic';
import { getMembership, getPdf } from '../logic/membershipLogic';

const minuteInMs = 60 * 1000;
const maxDelayInMs = 60 * minuteInMs;

// Failed emails wait longer after every attempt (up to an hour), so they
// neither crash the server nor block the emails queued behind them
type Failures = Map<number, { attempts: number; retryAt: number }>;

const confirmationFailures: Failures = new Map();
const membershipFailures: Failures = new Map();
let isRunning = false;

export async function execute() {
  if (isRunning) return;
  isRunning = true;

  try {
    await deleteExpiredApplications();

    await processQueue(
      'Confirmation email',
      confirmationFailures,
      getUnsentConfirmations,
      async ({ id, email }) => {
        const token = await createConfirmationToken(id);
        await sendConfirmationEmail(email, token);
        await markConfirmationSent(id);
      },
    );

    await processQueue(
      'Membership email',
      membershipFailures,
      getAllMembershipsWithUnsetEmails,
      async ({ id }) => {
        const membership = await getMembership(id);
        // An admin may have deleted the signatures while the emails before this
        // one were sent. Signing again adds a new entry.
        if (membership.signatureStatus !== 'signed') return;

        const pdf = await getPdf({
          ...membership,
          iban: maskIban(membership.iban),
        });
        await sendEmail(membership, pdf);
        await confirmEmailSent(id);
      },
    );
  } catch (error) {
    console.error('Membership email job failed:', error);
  } finally {
    isRunning = false;
  }
}

async function processQueue<T extends { id: number }>(
  name: string,
  failures: Failures,
  getItems: (excludedIds: number[]) => Promise<T[]>,
  processItem: (item: T) => Promise<void>,
) {
  const waitingIds = [...failures]
    .filter(([, failure]) => failure.retryAt > Date.now())
    .map(([id]) => id);

  for (const item of await getItems(waitingIds)) {
    try {
      await processItem(item);
      failures.delete(item.id);
    } catch (error) {
      const attempts = (failures.get(item.id)?.attempts ?? 0) + 1;
      const delay = Math.min(minuteInMs * 2 ** attempts, maxDelayInMs);

      failures.set(item.id, { attempts, retryAt: Date.now() + delay });
      console.error(`${name} ${item.id} failed (${attempts}x):`, error);
    }
  }
}
