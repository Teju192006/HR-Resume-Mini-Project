import app from './app';
import { config } from './config';
import { logger } from './utils/logger';
import { connectRedis } from './config/redis';
import { db } from './config/database';

const startServer = async () => {
  // Test database connection (non-blocking in dev)
  try {
    await db.raw('SELECT 1');
    logger.info('Database connection established');
  } catch (error) {
    logger.warn('Database unavailable, starting without DB connection');
  }

  // Connect to Redis (non-blocking in dev)
  try {
    await connectRedis();
  } catch (error) {
    logger.warn('Redis unavailable, starting without Redis connection');
  }

  // Start server regardless
  const server = app.listen(config.port, () => {
    logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    logger.info(`API available at ${config.apiBaseUrl}`);
  });

  // Graceful shutdown
  const gracefulShutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully`);

    server.close(async () => {
      logger.info('HTTP server closed');
      try {
        await db.destroy();
        logger.info('Database connection closed');
        process.exit(0);
      } catch (error) {
        process.exit(0);
      }
    });

    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

startServer();
