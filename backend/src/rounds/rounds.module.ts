import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { RoundsController } from './controllers/rounds.controller';
import { RoundParticipant } from './entities/round-participant.entity';
import { Round } from './entities/round.entity';
import { RoundsService } from './services/rounds.service';
import { TapsService } from './services/taps.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Round, RoundParticipant]), AuthModule],
  controllers: [RoundsController],
  providers: [RoundsService, TapsService],
  exports: [RoundsService, TapsService],
})
export class RoundsModule {}
