import { z } from 'zod';

export const updateUserDtoSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  avatar: z.string().url().optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserDtoSchema>;
