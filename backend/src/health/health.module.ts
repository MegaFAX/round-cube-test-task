import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HealthController } from './controllers/health.controller';

@Module({
  imports: [TypeOrmModule, TerminusModule],
  controllers: [HealthController],
  providers: [],
})
export class HealthModule {}
