import { NextFunction, Request, RequestHandler, Response } from 'express';
import { AppError } from '../utils/errors';

/**
 * Обгортка для асинхронних обробників маршрутів.
 * Прибирає потребу в try/catch у кожному контролері — помилки автоматично
 * потрапляють у errorHandler через next().
 */
export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Централізований обробник помилок.
 * Очікувані (operational) помилки повертаються клієнту з їхнім повідомленням.
 * Неочікувані помилки логуються на сервері, але клієнту повертається загальне
 * повідомлення — щоб не розкривати внутрішні деталі реалізації (безпека).
 */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        statusCode: err.statusCode,
      },
    });
    return;
  }

  // eslint-disable-next-line no-console
  console.error(`[UNHANDLED ERROR] ${req.method} ${req.originalUrl}:`, err);
  res.status(500).json({
    error: {
      message: 'Внутрішня помилка сервера',
      statusCode: 500,
    },
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: {
      message: `Маршрут ${req.method} ${req.originalUrl} не знайдено`,
      statusCode: 404,
    },
  });
}
