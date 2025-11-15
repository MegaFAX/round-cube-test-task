import { ConfigService } from '@nestjs/config';
import { Params } from 'nestjs-pino';

export const getPinoLoggerConfig = (configService: ConfigService): Params => {
  const isProduction = configService.get('NODE_ENV') === 'production';
  const logLevel = configService.get('LOG_LEVEL', 'info');
  const prettyPrint = configService.get('LOG_PRETTY', !isProduction) === 'true';

  return {
    pinoHttp: {
      transport: prettyPrint
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              levelFirst: true,
              translateTime: 'yyyy-mm-dd HH:MM:ss.l',
              singleLine: true,
              ignore: 'pid,hostname',
            },
          }
        : undefined,
      level: logLevel,
      redact: ['req.headers.authorization', 'req.headers.cookie', 'req.body.password'],
      serializers: {
        err: (err) => ({
          type: err.type,
          message: err.message,
          stack: err.stack,
          cause: err.cause,
        }),
      },
    },
    exclude: ['/health'],
  };
};
