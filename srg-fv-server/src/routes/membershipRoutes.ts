import { Router } from 'express';
import {
  applyMembership,
  confirmMembership,
  createMembership,
  getMembership,
  getMemberships,
  getPdf,
  updateMembership,
  deleteMembership,
  requestSignature,
  getMembershipToSign,
  signMembership,
} from '../controllers/membershipControllers';
import { getKeycloak } from './routeBase';
import { applyRateLimit } from '../middlewares/applyRateLimit';
import { requireSignatureToken } from '../middlewares/requireSignatureToken';
import { signatureRateLimit } from '../middlewares/signatureRateLimit';
import { validateData } from '../middlewares/validationMiddleware';
import {
  applyMembershipOptionsSchema,
  tokenOptionsSchema,
  getMembershipPdfOptionsSchema,
  membershipDataSchema,
  signMembershipOptionsSchema,
  updateMembershipSchema,
} from '../schemas/membershipSchemas';

const router = Router();
const keycloak = getKeycloak();

router.post(
  '/apply',
  applyRateLimit,
  validateData(applyMembershipOptionsSchema),
  applyMembership,
);

router.post('/confirm', validateData(tokenOptionsSchema), confirmMembership);

// The token from the email replaces the login for these two
router.post(
  '/signature/view',
  validateData(tokenOptionsSchema),
  getMembershipToSign,
);

router.post(
  '/signature',
  signatureRateLimit,
  requireSignatureToken,
  validateData(signMembershipOptionsSchema),
  signMembership,
);

router.get('/', keycloak.protect(), getMemberships);

router.post(
  '/',
  keycloak.protect(),
  validateData(membershipDataSchema),
  createMembership,
);

router.post(
  '/pdf',
  keycloak.protect(),
  validateData(getMembershipPdfOptionsSchema),
  getPdf,
);

router.get('/:id', keycloak.protect(), getMembership);

router.put(
  '/:id',
  keycloak.protect(),
  validateData(updateMembershipSchema),
  updateMembership,
);

router.post('/:id/signature-request', keycloak.protect(), requestSignature);

router.delete('/:id', keycloak.protect(), deleteMembership);

export default router;
