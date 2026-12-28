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
} from '../controllers/membershipControllers';
import { getKeycloak } from './routeBase';
import { applyRateLimit } from '../middlewares/applyRateLimit';
import { validateData } from '../middlewares/validationMiddleware';
import {
  applyMembershipOptionsSchema,
  confirmMembershipOptionsSchema,
  getMembershipPdfOptionsSchema,
  membershipDataSchema,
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
  validateData(membershipDataSchema),
  updateMembership,
);

router.delete('/:id', keycloak.protect(), deleteMembership);

export default router;
