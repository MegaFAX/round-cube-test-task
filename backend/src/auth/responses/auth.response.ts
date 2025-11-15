import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AuthResponse {
  @ApiProperty({
    description: 'JWT токен для авторизации API запросов',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @ApiProperty({
    description: 'Refresh токен (возвращается только для внутренних целей, пользователю отправляется в cookie)',
    example: '45c5b210-8a86-4db1-a14a-13e3a31a51e6',
    required: false,
  })
  refreshToken?: string;
}
