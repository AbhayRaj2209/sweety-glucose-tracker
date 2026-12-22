import { z } from 'zod';
import { MESSAGES, PASSWORD_MIN_LENGTH, ROLES } from '@sweety/shared';

const email = z
  .string({ required_error: MESSAGES.EMAIL_INVALID })
  .trim()
  .toLowerCase()
  .email(MESSAGES.EMAIL_INVALID)
  .max(255);

export const registerSchema = z.object({
  name: z.string({ required_error: MESSAGES.NAME_REQUIRED }).trim().min(1, MESSAGES.NAME_REQUIRED).max(100),
  email,
  password: z
    .string({ required_error: MESSAGES.PASSWORD_SHORT })
    .min(PASSWORD_MIN_LENGTH, MESSAGES.PASSWORD_SHORT)
    .max(72, 'Password must be at most 72 characters.'), // bcrypt ignores bytes past 72
  role: z.enum([ROLES.PATIENT, ROLES.DOCTOR]).default(ROLES.PATIENT),
});

export const loginSchema = z.object({
  email,
  password: z.string({ required_error: 'Please enter your password.' }).min(1, 'Please enter your password.'),
});
