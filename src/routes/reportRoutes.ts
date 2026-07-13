import { Router } from 'express';
import { ReportController } from '../controllers/ReportController';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { revenueReportQuerySchema } from '../validators/bookingValidators';

export function buildReportRoutes(controller: ReportController): Router {
  const router = Router();

  /**
   * @openapi
   * /api/reports/revenue:
   *   get:
   *     summary: Звіт про дохід за період
   *     tags: [Reports]
   *     parameters:
   *       - in: query
   *         name: from
   *         required: false
   *         schema: { type: string, example: "2024-09-01" }
   *       - in: query
   *         name: to
   *         required: false
   *         schema: { type: string, example: "2024-09-30" }
   *     responses:
   *       200:
   *         description: Сумарний дохід, кількість бронювань, середній чек
   */
  router.get(
    '/revenue',
    validate(revenueReportQuerySchema, 'query'),
    asyncHandler(controller.revenue)
  );

  /**
   * @openapi
   * /api/reports/room-utilization:
   *   get:
   *     summary: Звіт про завантаженість залів
   *     tags: [Reports]
   *     responses:
   *       200:
   *         description: Кількість бронювань, годин та дохід по кожному залу
   */
  router.get('/room-utilization', asyncHandler(controller.roomUtilization));

  /**
   * @openapi
   * /api/reports/service-popularity:
   *   get:
   *     summary: Звіт про популярність додаткових послуг
   *     tags: [Reports]
   *     responses:
   *       200:
   *         description: Кількість замовлень та дохід по кожній послузі
   */
  router.get('/service-popularity', asyncHandler(controller.servicePopularity));

  return router;
}
