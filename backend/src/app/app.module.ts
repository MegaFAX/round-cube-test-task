import { createKeyv } from '@keyv/redis';
import { CacheModule } from '@nestjs/cache-manager';
import { CacheModuleAsyncOptions, CacheOptions } from '@nestjs/cache-manager/dist/interfaces/cache-module.interface';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule, PinoLogger } from 'nestjs-pino';

import { AuthModule } from '../auth/auth.module';
import { getPinoLoggerConfig } from '../config/logger.config';
import { getTypeOrmConfig } from '../config/typeorm.config';
import { HealthModule } from '../health/health.module';
import { RoundsModule } from '../rounds/rounds.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    EventEmitterModule.forRoot(),

    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => getPinoLoggerConfig(configService),
    }),

    CacheModule.registerAsync<CacheModuleAsyncOptions>({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService): Promise<CacheOptions> => ({
        stores: [createKeyv(configService.get<string>('CACHE__REDIS_CONNECT_URL', { infer: true }))],
      }),
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule, LoggerModule],
      inject: [ConfigService, PinoLogger],
      useFactory: (configService: ConfigService, logger: PinoLogger) => {
        logger.setContext('TypeORM');
        return getTypeOrmConfig(configService, logger);
      },
    }),

    HealthModule,
    AuthModule,
    UsersModule,
    RoundsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
