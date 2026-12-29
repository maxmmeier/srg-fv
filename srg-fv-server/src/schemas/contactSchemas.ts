import { z } from 'zod';

// The app checks the same limits
export const contactOptionsSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().pipe(z.email().max(254)),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^\(?\+?(?:[\s()/.-]*\d){5,20}[\s()/.-]*$/),
  message: z.string().trim().min(1).max(5000),
  // Solution of the captcha, checked by requireCaptcha
  altcha: z.string().min(1).max(5000),
});

export type ContactOptions = z.infer<typeof contactOptionsSchema>;
