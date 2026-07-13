import 'dotenv/config';
import { createApp } from './app';
import { seedInitialData } from './config/seed';

const PORT = Number(process.env.PORT) || 3000;

async function bootstrap(): Promise<void> {
  const { app, container } = createApp();

  if (process.env.SEED_DATA !== 'false') {
    await seedInitialData(container);
  }

  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Сервер запущено на http://localhost:${PORT}`);
    // eslint-disable-next-line no-console
    console.log(`Swagger-документація: http://localhost:${PORT}/api-docs`);
  });
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Не вдалося запустити сервер:', err);
  process.exit(1);
});
