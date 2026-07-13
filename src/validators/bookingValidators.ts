import { z } from 'zod';

export const createBookingSchema = z.object({
  roomId: z.string().uuid('Некоректний формат ID залу'),
  date: z.string().min(1, 'Дата обов’язкова'),
  startTime: z.string().min(1, 'Час початку обов’язковий'),
  durationHours: z.number().positive('Тривалість має бути додатним числом'),
  selectedServiceIds: z.array(z.string().uuid()).optional(),
});

export const bookingIdParamSchema = z.object({
  id: z.string().uuid('Некоректний формат ID бронювання'),
});

export const revenueReportQuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});
