import { app } from './app.js';
import { env } from './configs/env.js';
import { getDatabase, closeDatabase } from './database/connection.js';
import { storageProvider } from './providers/storageProvider.js';

async function bootstrap() {
  await storageProvider.ensureUploadDir();
  await getDatabase();

  const server = app.listen(env.port, () => {
    console.log(
      `[server] API rodando em http://localhost:${env.port} (${env.nodeEnv})`,
    );
  });

  const shutdown = async (signal) => {
    console.log(`[server] Recebido ${signal}. Encerrando...`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch(async (error) => {
  console.error('[server] Falha ao iniciar a aplicação:', error);
  await closeDatabase();
  process.exit(1);
});
