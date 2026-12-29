import express from 'express';
import cors from 'cors';
import membershipRoutes from './routes/membershipRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import contactRoutes from './routes/contactRoutes';
import { errorHandler } from './middlewares/errorHandler';
import dotenv from 'dotenv';
import Keycloak, { KeycloakConfig } from 'keycloak-connect';
import cron from 'node-cron';
import { execute } from './jobs/membershipEmailJob';

dotenv.config();

const allowedOrigins = [process.env.CORS_URL ?? ''];

console.log(allowedOrigins);

const options: cors.CorsOptions = {
  origin: allowedOrigins,
};

const app = express();

// Number of reverse proxies in front of the server. Without it the rate limit
// would see the proxy's address and count all visitors as one.
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || 0);

const keycloakConfig = {
  'confidential-port': 0,
  realm: process.env.KEYCLOAK_REALM,
  'auth-server-url': `${process.env.KEYCLOAK_URL}`,
  'ssl-required': 'external',
  resource: process.env.KEYCLOAK_CLIENT,
  'bearer-only': true,
} as KeycloakConfig;

const keycloak = new Keycloak({}, keycloakConfig);
app.use(keycloak.middleware());

app.use(cors(options));

// These contain two signatures of up to 64 KB each, which is more than the
// default limit of 100 KB. Has to come before the general parser.
app.use(
  ['/api/membership/apply', '/api/membership/signature'],
  express.json({ limit: '200kb' }),
);
app.use(express.json());

// Routes
app.use('/api/membership', membershipRoutes);
app.use('/api/appointment', appointmentRoutes);
app.use('/api/contact', contactRoutes);

// Global error handler (should be after routes)
app.use(errorHandler);

cron.schedule('* * * * *', async () => {
  await execute();
});

export default app;
