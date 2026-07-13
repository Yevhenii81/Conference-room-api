import { Router } from 'express';
import { RoomController } from '../controllers/RoomController';
import { asyncHandler } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import {
  createRoomSchema,
  roomIdParamSchema,
  searchRoomsSchema,
  updateRoomSchema,
} from '../validators/roomValidators';

export function buildRoomRoutes(controller: RoomController): Router {
  const router = Router();

  /**
   * @openapi
   * /api/rooms:
   *   post:
   *     summary: Додати новий конференц-зал
   *     tags: [Rooms]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateRoomInput'
   *     responses:
   *       201:
   *         description: Зал успішно створено
   *       422:
   *         description: Помилка валідації вхідних даних
   */
  router.post('/', validate(createRoomSchema), asyncHandler(controller.create));

  /**
   * @openapi
   * /api/rooms:
   *   get:
   *     summary: Отримати список усіх залів
   *     tags: [Rooms]
   *     responses:
   *       200:
   *         description: Список залів
   */
  router.get('/', asyncHandler(controller.getAll));

  /**
   * @openapi
   * /api/rooms/search:
   *   get:
   *     summary: Пошук доступних залів за датою, часом та місткістю
   *     tags: [Rooms]
   *     parameters:
   *       - in: query
   *         name: date
   *         required: true
   *         schema: { type: string, example: "2024-09-01" }
   *       - in: query
   *         name: startTime
   *         required: true
   *         schema: { type: string, example: "10:00" }
   *       - in: query
   *         name: endTime
   *         required: true
   *         schema: { type: string, example: "14:00" }
   *       - in: query
   *         name: capacity
   *         required: false
   *         schema: { type: integer, example: 50 }
   *     responses:
   *       200:
   *         description: Список доступних залів
   */
  router.get('/search', validate(searchRoomsSchema, 'query'), asyncHandler(controller.search));

  /**
   * @openapi
   * /api/rooms/{id}:
   *   get:
   *     summary: Отримати зал за ID
   *     tags: [Rooms]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string, format: uuid }
   *     responses:
   *       200:
   *         description: Дані залу
   *       404:
   *         description: Зал не знайдено
   */
  router.get('/:id', validate(roomIdParamSchema, 'params'), asyncHandler(controller.getById));

  /**
   * @openapi
   * /api/rooms/{id}:
   *   patch:
   *     summary: Оновити інформацію про зал
   *     tags: [Rooms]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string, format: uuid }
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UpdateRoomInput'
   *     responses:
   *       200:
   *         description: Зал успішно оновлено
   *       404:
   *         description: Зал не знайдено
   */
  router.patch(
    '/:id',
    validate(roomIdParamSchema, 'params'),
    validate(updateRoomSchema),
    asyncHandler(controller.update)
  );

  /**
   * @openapi
   * /api/rooms/{id}:
   *   delete:
   *     summary: Видалити конференц-зал
   *     tags: [Rooms]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: string, format: uuid }
   *     responses:
   *       200:
   *         description: Зал успішно видалено
   *       404:
   *         description: Зал не знайдено
   */
  router.delete('/:id', validate(roomIdParamSchema, 'params'), asyncHandler(controller.remove));

  return router;
}
