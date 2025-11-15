import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';
import { DataSource, Repository } from 'typeorm';

import { RoundsService } from './rounds.service';
import { BadRequestError } from '../../app/errors/bad-request.error';
import { ConflictError } from '../../app/errors/conflict.error';
import { NotFoundError } from '../../app/errors/not-found.error';
import { User } from '../../users/entities/user.entity';
import { RoundParticipant } from '../entities/round-participant.entity';
import { Round } from '../entities/round.entity';

@Injectable()
export class TapsService {
  constructor(
    @InjectRepository(Round)
    private readonly roundsRepository: Repository<Round>,
    @InjectPinoLogger(TapsService.name)
    private readonly logger: PinoLogger,
    private readonly roundsService: RoundsService,
    private readonly dataSource: DataSource,
  ) {}

  async tap(
    roundId: string,
    user: User,
  ): Promise<{
    taps: number;
    score: number;
  }> {
    const round = await this.roundsRepository.findOne({
      where: { id: roundId },
    });

    if (!round) {
      throw new NotFoundError(`Раунд с ID ${roundId} не найден`);
    }

    if (!this.roundsService.isRoundActive(round)) {
      throw new ConflictError('Раунд не активен');
    }

    if (user.role !== 'survivor' && user.role !== 'nikita' && user.role !== 'admin') {
      throw new BadRequestError('Только выжившие и админы могут тапать по гусю');
    }

    return await this.dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .insert()
        .into(RoundParticipant)
        .values({
          roundId: round.id,
          userId: user.id,
          taps: 0,
          score: 0,
        })
        .orIgnore()
        .execute();

      const participantUpdateResult = await manager
        .createQueryBuilder()
        .update(RoundParticipant)
        .set({
          taps: () => 'taps + 1',
          score: () => (user.role === 'nikita' ? 'score' : 'score + CASE WHEN (taps + 1) % 11 = 0 THEN 10 ELSE 1 END'),
        })
        .where('roundId = :roundId', { roundId })
        .andWhere('userId = :userId', { userId: user.id })
        .returning(['taps', 'score'])
        .execute();

      if (!participantUpdateResult.raw || participantUpdateResult.raw.length === 0) {
        throw new NotFoundError('Участник не найден после обновления');
      }

      const newTaps = participantUpdateResult.raw[0].taps;
      const newScore = participantUpdateResult.raw[0].score;
      const isEleventh = newTaps % 11 === 0;

      if (user.role !== 'nikita') {
        const scoreIncrement = isEleventh ? 10 : 1;
        await manager.increment(Round, { id: roundId }, 'totalTaps', 1);
        await manager.increment(Round, { id: roundId }, 'totalScore', scoreIncrement);
      }

      this.logger.debug(
        {
          roundId,
          userId: user.id,
          username: user.username,
          role: user.role,
          taps: newTaps,
          score: newScore,
        },
        'Тап обработан',
      );

      return {
        taps: newTaps,
        score: newScore,
      };
    });
  }
}
