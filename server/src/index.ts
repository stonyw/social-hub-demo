import { config } from './config';
import { ensureDirs, paths } from './config/paths';
import { createApp } from './http/app';
import { logger } from './logger';
import { isPortFree, lanAddresses } from './net';

async function main(): Promise<void> {
  ensureDirs();

  if (!(await isPortFree(config.port, config.host))) {
    logger.error('port already in use', { host: config.host, port: config.port });
    process.exit(1);
  }

  const app = await createApp();
  await app.listen({ port: config.port, host: config.host });

  logger.info('server started', {
    url: `http://${config.host}:${config.port}`,
    dataDir: paths.root,
    lanAddresses: lanAddresses(),
    version: config.version,
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info('shutting down', { signal });
    await app.close();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void main();
