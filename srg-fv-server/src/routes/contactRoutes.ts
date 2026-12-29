import { Router } from 'express';
import { sendContactMessage } from '../controllers/contactControllers';
import { createCaptcha, requireCaptcha } from '../middlewares/captcha';
import {
  contactRateLimit,
  contactRecipientRateLimit,
} from '../middlewares/contactRateLimit';
import { validateData } from '../middlewares/validationMiddleware';
import { contactOptionsSchema } from '../schemas/contactSchemas';

const router = Router();

router.get('/captcha', createCaptcha);

router.post(
  '/',
  contactRateLimit,
  validateData(contactOptionsSchema),
  requireCaptcha,
  contactRecipientRateLimit,
  sendContactMessage,
);

export default router;
