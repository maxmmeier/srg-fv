import { z } from 'zod';

// 50 characters is the size of the database columns
const requiredText = z.string().trim().min(1).max(50);

export const addAppointmentOptionsSchema = z.object({
  timestamp: z.string(),
  location: requiredText,
  name: requiredText,
});
