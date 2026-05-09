import { z } from 'zod';

export const cardSchema = z.object({
  name: z.string().min(3, { message: 'El nombre es muy corto' }),
  cardNumber: z.string().length(16, { message: 'Deben ser 16 dígitos' }).regex(/^\d+$/, { message: 'Solo números' }),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, { message: 'Formato MM/AA inválido' }),
  cvv: z.string().min(3, { message: 'Mínimo 3 dígitos' }).max(4).regex(/^\d+$/, { message: 'Solo números' }),
});

export type CardFormData = z.infer<typeof cardSchema>;
