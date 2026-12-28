// Runs dbmate with the same environment variables as the server, so that no
// separate DATABASE_URL is needed: npm run migrate -- <dbmate command>
import { spawnSync } from 'child_process';
import { resolveBinary } from 'dbmate';
import dotenv from 'dotenv';

// Same files and order as in src/config/env.ts
dotenv.config({ path: ['.env.local', '.env'], quiet: true });

const host = process.env.DATABASE_HOST || 'localhost';
const user = encodeURIComponent(process.env.DATABASE_USER ?? '');
const password = encodeURIComponent(process.env.DATABASE_PASSWORD ?? '');
const schema = encodeURIComponent(process.env.DATABASE_SCHEMA ?? '');

const args = process.argv.slice(2);

const { status, error } = spawnSync(
  resolveBinary(),
  // The schema dump needs mysqldump, which is not installed everywhere
  ['--no-dump-schema', ...(args.length > 0 ? args : ['up'])],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      // Same address as in src/logic/logicBase.ts
      DATABASE_URL: `mysql://${user}:${password}@${host}:3306/${schema}`,
    },
  },
);

if (error) console.error('Starting dbmate failed:', error.message);

// Keeps the server from starting if a migration has failed
process.exit(status ?? 1);
