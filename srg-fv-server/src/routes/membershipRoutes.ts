import { Router } from 'express';
import {
  applyMembership,
  confirmMembership,
  getMemberships,
  getPdf,
  deleteMembership,
} from '../controllers/membershipControllers';
import { getKeycloak } from './routeBase';
import { applyRateLimit } from '../middlewares/applyRateLimit';
import { validateData } from '../middlewares/validationMiddleware';
import {
  applyMembershipOptionsSchema,
  confirmMembershipOptionsSchema,
  getMembershipPdfOptionsSchema,
} from '../schemas/membershipSchemas';

const router = Router();
const keycloak = getKeycloak();

router.post(
  '/apply',
  applyRateLimit,
  validateData(applyMembershipOptionsSchema),
  applyMembership,
);

router.post(
  '/confirm',
  validateData(confirmMembershipOptionsSchema),
  confirmMembership,
);

router.get('/', keycloak.protect(), getMemberships);

router.post(
  '/pdf',
  keycloak.protect(),
  validateData(getMembershipPdfOptionsSchema),
  getPdf,
);

router.delete('/:id', keycloak.protect(), deleteMembership);

export default router;
