import { z } from 'zod';

const serviceInputSchema = z.object({
  name: z.string().trim().min(1, 'Назва послуги обов’язкова').max(100),
  price: z.number().nonnegative('Вартість послуги не може бути від’ємною'),
});

export const createRoomSchema = z.object({
  name: z.string().trim().min(1, 'Назва залу обов’язкова').max(100),
  capacity: z.number().int().positive('Місткість має бути додатним цілим числом'),
  basePricePerHour: z.number().positive('Базова вартість має бути додатним числом'),
  services: z.array(serviceInputSchema).optional(),
});

export const updateRoomSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    capacity: z.number().int().positive().optional(),
    basePricePerHour: z.number().positive().optional(),
    addServices: z.array(serviceInputSchema).optional(),
    removeServiceIds: z.array(z.string().uuid()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Потрібно вказати хоча б одне поле для оновлення',
  });

export const searchRoomsSchema = z.object({
  date: z.string().min(1, 'Дата обов’язкова'),
  startTime: z.string().min(1, 'Час початку обов’язковий'),
  endTime: z.string().min(1, 'Час завершення обов’язковий'),
  capacity: z.coerce.number().int().positive().optional(),
});

export const roomIdParamSchema = z.object({
  id: z.string().uuid('Некоректний формат ID залу'),
});
