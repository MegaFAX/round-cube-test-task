import { ApiProperty } from '@nestjs/swagger';

export class MeResponse {
  @ApiProperty({ description: 'ID пользователя', example: 'a1b2c3d4-e5f6-7890-1234-567890abcdef' })
  id: string;

  @ApiProperty({ description: 'Имя пользователя', example: 'admin' })
  username: string;

  @ApiProperty({ description: 'Роль пользователя', example: 'admin' })
  role: string;
}
