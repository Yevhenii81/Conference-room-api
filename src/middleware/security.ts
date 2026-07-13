import rateLimit from 'express-rate-limit';

/**
 * Обмеження кількості запитів на IP, щоб захистити API від зловживань
 * (brute-force, DoS-подібне навантаження). Значення можна винести в .env.
 */
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 хвилин
  max: 300, // максимум запитів на IP за вікно
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Забагато запитів з цієї адреси. Спробуйте пізніше.',
      statusCode: 429,
    },
  },
});
