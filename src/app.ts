import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { buildContainer } from './container';
import { buildRoomRoutes } from './routes/roomRoutes';
import { buildBookingRoutes } from './routes/bookingRoutes';
import { buildReportRoutes } from './routes/reportRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiRateLimiter } from './middleware/security';
import { swaggerSpec } from './config/swagger';

export function createApp(): { app: Application; container: ReturnType<typeof buildContainer> } {
  const container = buildContainer();
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));
  app.use(morgan('tiny'));
  app.use('/api', apiRateLimiter);

  app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }));

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use('/api/rooms', buildRoomRoutes(container.controllers.roomController));
  app.use('/api/bookings', buildBookingRoutes(container.controllers.bookingController));
  app.use('/api/reports', buildReportRoutes(container.controllers.reportController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app, container };
}
