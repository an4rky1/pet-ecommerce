import { z } from 'zod';

export const loginDtoSchema = z.object({
  email: z.string().email({ message: 'Invalid email' }),
  password: z.string().min(8),
});

export const registerDtoSchema = z.object({
  email: z.string().email({ message: 'Invalid email' }),
  password: z.string().min(8),
  name: z.string().min(2).max(100),
});

export const refreshTokenDtoSchema = z.object({
  refreshToken: z.string(),
});

export type LoginDto = z.infer<typeof loginDtoSchema>;
export type RegisterDto = z.infer<typeof registerDtoSchema>;
export type RefreshTokenDto = z.infer<typeof refreshTokenDtoSchema>;
