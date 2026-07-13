import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { bookingIdParamSchema, createBookingSchema } from '../validators/bookingValidators';

export function buildBookingRoutes(controller: BookingController): Router {
  const router = Router();

  /**
   * @openapi
   * /api/bookings:
   *   post:
   *     summary: Забронювати зал
   *     tags: [Bookings]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateBookingInput'
   *     responses:
   *       201:
   *         description: Бронювання успішно створено, з розрахунком вартості
   *       409:
   *         description: Зал уже заброньовано на цей період
   *       422:
   *         description: Помилка валідації вхідних даних
   */
  router.post('/', validate(createBookingSchema), asyncHandler(controller.create));

  /**
   * @openapi
   * /api/bookings:
   *   get:
   *     summary: Отримати список усіх бронювань
   *     tags: [Bookings]
   *     responses:
   *       200:
   *         description: Список бронювань
   */
  router.get('/', asyncHandler(controller.getAll));

  /**
   * @openapi
   * /api/bookings/{id}:
   *   get:
   *     summary: Отримати бронювання за ID
   *     tags: [Bookings]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string, format: uuid }
   *     responses:
   *       200:
   *         description: Дані бронювання
   *       404:
   *         description: Бронювання не знайдено
   */
  router.get('/:id', validate(bookingIdParamSchema, 'params'), asyncHandler(controller.getById));

  /**
   * @openapi
   * /api/bookings/{id}/cancel:
   *   post:
   *     summary: Скасувати бронювання
   *     tags: [Bookings]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string, format: uuid }
   *     responses:
   *       200:
   *         description: Бронювання скасовано
   *       404:
   *         description: Бронювання не знайдено
   *       409:
   *         description: Бронювання вже скасовано
   */
  router.post(
    '/:id/cancel',
    validate(bookingIdParamSchema, 'params'),
    asyncHandler(controller.cancel)
  );

  return router;
}
