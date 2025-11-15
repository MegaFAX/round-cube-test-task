import { ApiProperty } from '@nestjs/swagger';

export class TapResponse {
  @ApiProperty({ description: 'Количество тапов пользователя' })
  taps: number;

  @ApiProperty({ description: 'Количество очков пользователя' })
  score: number;
}
