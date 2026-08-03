import { z } from 'zod';

export const chatMessageSchema = z.object({
  message: z
    .string({ required_error: 'Message is required' })
    .trim()
    .min(1, 'Message cannot be empty'),
});

export const affordabilitySchema = z.object({
  price: z
    .number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
    .positive('Price must be a positive number'),
  category: z.string().trim().optional(),
  description: z.string().trim().optional(),
});
