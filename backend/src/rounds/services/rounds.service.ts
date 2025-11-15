import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Repository } from 'typeorm';

import { NotFoundError } from '../../app/errors/not-found.error';
import { User } from '../../users/entities/user.entity';
import { RoundParticipant } from '../entities/round-participant.entity';
import { Round } from '../entities/round.entity';
import { RoundStatus } from '../enums/round-status.enum';

@Injectable()
export class RoundsService {
  constructor(
    @InjectRepository(Round)
    private readonly roundsRepository: Repository<Round>,
    @InjectRepository(RoundParticipant)
    private readonly participantsRepository: Repository<RoundParticipant>,
    @InjectPinoLogger(RoundsService.name)
    private readonly logger: PinoLogger,
    private readonly configService: ConfigService,
  ) {}

  private getRoundDurationSeconds(): number {
    return this.configService.get<number>('ROUND_DURATION', 60, { infer: true });
  }

  private getCooldownDurationSeconds(): number {
    return this.configService.get<number>('COOLDOWN_DURATION', 30, { infer: true });
  }

  getRoundStatus(round: Round): RoundStatus {
    const now = new Date();

    if (now < round.startDate) {
      return RoundStatus.COOLDOWN;
    }

    if (now >= round.startDate && now <= round.endDate) {
      return RoundStatus.ACTIVE;
    }

    return RoundStatus.FINISHED;
  }

  async createRound(): Promise<Round> {
    const now = new Date();
    const cooldownSeconds = this.getCooldownDurationSeconds();
    const roundDurationSeconds = this.getRoundDurationSeconds();

    const startDate = new Date(now.getTime() + cooldownSeconds * 1000);
    const endDate = new Date(startDate.getTime() + roundDurationSeconds * 1000);

    const round = this.roundsRepository.create({
      startDate,
      endDate,
      totalTaps: 0,
      totalScore: 0,
    });

    const savedRound = await this.roundsRepository.save(round);
    this.logger.info(
      {
        roundId: savedRound.id,
        startDate: savedRound.startDate,
        endDate: savedRound.endDate,
      },
      'Создан новый раунд',
    );

    return savedRound;
  }

  async findAll(): Promise<Round[]> {
    return this.roundsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Round | null> {
    return this.roundsRepository.findOne({
      where: { id },
      relations: ['participants', 'participants.user'],
    });
  }

  isRoundActive(round: Round): boolean {
    const now = new Date();
    return now >= round.startDate && now <= round.endDate;
  }

  async getStatistics(
    roundId: string,
    currentUser: User,
  ): Promise<{
    totalTaps: number;
    totalScore: number;
    winner: { username: string; score: number } | null;
    myScore: number;
    participants: Array<{ username: string; taps: number; score: number }>;
  }> {
    const round = await this.findById(roundId);

    if (!round) {
      throw new NotFoundError(`Раунд с ID ${roundId} не найден`);
    }

    const participants = await this.participantsRepository.find({
      where: { roundId },
      relations: ['user'],
    });

    const validParticipants = participants.filter((p) => p.user.role !== 'nikita');

    let winner: { username: string; score: number } | null = null;
    if (validParticipants.length > 0) {
      const winnerParticipant = validParticipants.reduce((prev, current) =>
        current.score > prev.score ? current : prev,
      );
      winner = {
        username: winnerParticipant.user.username,
        score: winnerParticipant.score,
      };
    }

    const myParticipant = participants.find((p) => p.userId === currentUser.id);
    const myScore = myParticipant?.score || 0;

    const participantsStats = validParticipants.map((p) => ({
      username: p.user.username,
      taps: p.taps,
      score: p.score,
    }));

    return {
      totalTaps: round.totalTaps,
      totalScore: round.totalScore,
      winner,
      myScore,
      participants: participantsStats,
    };
  }
}
