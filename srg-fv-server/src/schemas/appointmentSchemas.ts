import { z } from 'zod';

// 50 characters is the size of the database columns
const requiredText = z.string().trim().min(1).max(50);

// The app sends the time in UTC as "2030-12-31 18:00:00"
const futureTimestamp = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  .refine((value) => new Date(`${value.replace(' ', 'T')}Z`) > new Date(), {
    error: 'not in the future',
  });

export const addAppointmentOptionsSchema = z.object({
  timestamp: futureTimestamp,
  location: requiredText,
  name: requiredText,
});
