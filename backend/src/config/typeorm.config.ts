import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { DataSourceOptions } from 'typeorm';

const getTypeOrmLogger = (pinoLogger?: PinoLogger | Logger) => {
  const logger = pinoLogger || new Logger('TypeORM');

  return {
    logQuery: (query: string, parameters?: unknown[]) => {
      if (query.trim() === 'SELECT 1') {
        return;
      }

      if (pinoLogger instanceof PinoLogger) {
        pinoLogger.debug({ query, parameters }, 'TypeORM запрос');
      } else {
        logger.debug(`TypeORM запрос: ${query} ${parameters ? JSON.stringify(parameters) : ''}`);
      }
    },
    logQueryError: (error: Error, query: string, parameters?: unknown[]) => {
      if (pinoLogger instanceof PinoLogger) {
        pinoLogger.error({ query, parameters, error: error.message }, 'Ошибка запроса TypeORM');
      } else {
        logger.error(
          `Ошибка запроса TypeORM: ${query} ${parameters ? JSON.stringify(parameters) : ''} - ${error.message}`,
        );
      }
    },
    logQuerySlow: (time: number, query: string, parameters?: unknown[]) => {
      if (pinoLogger instanceof PinoLogger) {
        pinoLogger.warn({ query, parameters, time }, 'Медленный запрос TypeORM');
      } else {
        logger.warn(`Медленный запрос TypeORM (${time}ms): ${query} ${parameters ? JSON.stringify(parameters) : ''}`);
      }
    },
    logMigration: (message: string) => {
      if (pinoLogger instanceof PinoLogger) {
        pinoLogger.info(message);
      } else {
        (logger as Logger).log(message);
      }
    },
    logSchemaBuild: (message: string) => {
      if (pinoLogger instanceof PinoLogger) {
        pinoLogger.info(message);
      } else {
        (logger as Logger).log(message);
      }
    },
    log: (level: 'log' | 'info' | 'warn' | 'error', message: string) => {
      switch (level) {
        case 'log':
        case 'info':
          if (pinoLogger instanceof PinoLogger) {
            pinoLogger.info(message);
          } else {
            (logger as Logger).log(message);
          }
          break;
        case 'warn':
          if (pinoLogger instanceof PinoLogger) {
            pinoLogger.warn(message);
          } else {
            logger.warn(message);
          }
          break;
        case 'error':
          if (pinoLogger instanceof PinoLogger) {
            pinoLogger.error(message);
          } else {
            logger.error(message);
          }
          break;
      }
    },
  };
};

export const getTypeOrmConfig = (configService: ConfigService, pinoLogger?: PinoLogger): DataSourceOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST', 'postgres'),
  port: configService.get('DB_PORT', 5432),
  username: configService.get('DB_USERNAME', 'postgres'),
  password: configService.get('DB_PASSWORD', 'postgres'),
  database: configService.get('DB_DATABASE', 'jettonfun'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: false,
  logging: configService.get('NODE_ENV') === 'development',
  logger: configService.get('NODE_ENV') === 'development' ? getTypeOrmLogger(pinoLogger) : undefined,
});
