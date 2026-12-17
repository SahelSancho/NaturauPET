import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function bootstrap() {
  const app = createApp();

  await prisma.$connect();

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`Naturau Pet API em http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch(async (error) => {
  console.error('Falha ao iniciar a API', error);
  await prisma.$disconnect();
  process.exit(1);
});
