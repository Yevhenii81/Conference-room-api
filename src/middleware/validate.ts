import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../utils/errors';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Фабрика middleware для валідації частини запиту (body/query/params) за Zod-схемою.
 * У разі помилки формує зрозуміле повідомлення і передає його в централізований errorHandler.
 */
export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join('.') || part}: ${issue.message}`)
        .join('; ');
      next(new ValidationError(message));
      return;
    }
    // Підміняємо оригінальні дані валідованими/типізованими (напр. coerce number з query).
    (req as unknown as Record<RequestPart, unknown>)[part] = result.data;
    next();
  };
}
