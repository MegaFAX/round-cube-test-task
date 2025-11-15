import {
  BadRequestException,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

import { BadRequestError } from '../../app/errors/bad-request.error';
import { ConflictError } from '../../app/errors/conflict.error';
import { NotFoundError } from '../../app/errors/not-found.error';
import { GetUser } from '../../auth/decorators/get-user.decorator';
import { Roles } from '../../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { User } from '../../users/entities/user.entity';
import { RoundResponse } from '../responses/round.response';
import { TapResponse } from '../responses/tap.response';
import { RoundsService } from '../services/rounds.service';
import { TapsService } from '../services/taps.service';

@ApiTags('rounds')
@Controller('api/rounds')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RoundsController {
  constructor(
    @InjectPinoLogger(RoundsController.name)
    private readonly logger: PinoLogger,
    private readonly roundsService: RoundsService,
    private readonly tapsService: TapsService,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Создать новый раунд (только для admin)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Раунд успешно создан',
    type: RoundResponse,
  })
  async createRound(): Promise<RoundResponse> {
    const round = await this.roundsService.createRound();
    const status = this.roundsService.getRoundStatus(round);

    return {
      id: round.id,
      createdAt: round.createdAt,
      startDate: round.startDate,
      endDate: round.endDate,
      totalTaps: round.totalTaps,
      totalScore: round.totalScore,
      status,
      winner: null,
      myScore: 0,
    };
  }

  @Get()
  @ApiOperation({ summary: 'Получить список всех раундов' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Список раундов',
    type: [RoundResponse],
  })
  async findAll(): Promise<RoundResponse[]> {
    const rounds = await this.roundsService.findAll();

    return rounds.map((round) => ({
      id: round.id,
      createdAt: round.createdAt,
      startDate: round.startDate,
      endDate: round.endDate,
      totalTaps: round.totalTaps,
      totalScore: round.totalScore,
      status: this.roundsService.getRoundStatus(round),
      winner: null,
      myScore: 0,
    }));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить детали раунда' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Детали раунда',
    type: RoundResponse,
  })
  async findOne(@Param('id') id: string, @GetUser() user: User): Promise<RoundResponse> {
    const round = await this.roundsService.findById(id);

    if (!round) {
      throw new NotFoundException(`Раунд с ID ${id} не найден`);
    }

    const status = this.roundsService.getRoundStatus(round);

    try {
      const statistics = await this.roundsService.getStatistics(id, user);

      return {
        id: round.id,
        createdAt: round.createdAt,
        startDate: round.startDate,
        endDate: round.endDate,
        totalTaps: round.totalTaps,
        totalScore: round.totalScore,
        status,
        winner: statistics.winner,
        myScore: statistics.myScore,
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Post(':id/tap')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Тап по гусю' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Тап успешно обработан',
    type: TapResponse,
  })
  async tap(@Param('id') roundId: string, @GetUser() user: User): Promise<TapResponse> {
    try {
      const result = await this.tapsService.tap(roundId, user);

      return {
        taps: result.taps,
        score: result.score,
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof ConflictError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof BadRequestError) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Ошибка при обработке тапа');
    }
  }
}
