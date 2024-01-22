import { z } from 'zod';

export const updateUserDtoSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email({ message: 'Invalid email' }).optional(),
  avatar: z.string().url({ message: 'Invalid URL' }).optional().nullable(),
});

export const updateProfileDtoSchema = z.object({
  bio: z.string().max(500).optional(),
  website: z.string().url({ message: 'Invalid URL' }).optional(),
  location: z.string().max(100).optional(),
  avatar: z.string().url({ message: 'Invalid URL' }).optional().nullable(),
});

export const updateSettingsDtoSchema = z.object({
  emailNotifications: z.boolean().optional(),
  twoFactorEnabled: z.boolean().optional(),
  language: z.string().optional(),
  timezone: z.string().optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserDtoSchema>;
export type UpdateProfileDto = z.infer<typeof updateProfileDtoSchema>;
export type UpdateSettingsDto = z.infer<typeof updateSettingsDtoSchema>;
