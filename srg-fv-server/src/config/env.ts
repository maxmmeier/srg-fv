import dotenv from 'dotenv';

// .env is committed and only holds development defaults.
// Secrets belong in .env.local (ignored by git) or the real environment.
dotenv.config({ path: ['.env.local', '.env'] });
