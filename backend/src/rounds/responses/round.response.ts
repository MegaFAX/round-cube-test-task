import { ApiProperty } from '@nestjs/swagger';

import { RoundStatus } from '../enums/round-status.enum';

export class Winner {
  @ApiProperty({ description: 'Имя победителя' })
  username: string;

  @ApiProperty({ description: 'Очки победителя' })
  score: number;
}

export class RoundResponse {
  @ApiProperty({ description: 'ID раунда' })
  id: string;

  @ApiProperty({ description: 'Дата создания раунда' })
  createdAt: Date;

  @ApiProperty({ description: 'Дата начала раунда' })
  startDate: Date;

  @ApiProperty({ description: 'Дата окончания раунда' })
  endDate: Date;

  @ApiProperty({ description: 'Общее количество тапов в раунде' })
  totalTaps: number;

  @ApiProperty({ description: 'Общее количество очков в раунде' })
  totalScore: number;

  @ApiProperty({ description: 'Статус раунда', enum: RoundStatus })
  status: RoundStatus;

  @ApiProperty({ description: 'Победитель раунда (если раунд завершен)', type: Winner, nullable: true })
  winner: Winner | null;

  @ApiProperty({ description: 'Очки текущего пользователя' })
  myScore: number;
}
