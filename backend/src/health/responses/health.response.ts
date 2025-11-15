import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsObject, IsString, ValidateNested } from 'class-validator';

export class DatabaseStatus {
  @ApiProperty({
    description: 'Статус подключения к базе данных',
    example: 'up',
    enum: ['up', 'down'],
  })
  @IsString()
  @IsNotEmpty()
  status: string;
}

export class HealthResponse {
  @ApiProperty({
    description: 'Общий статус работоспособности сервиса',
    example: 'up',
    enum: ['up', 'down'],
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({
    description: 'Временная метка проверки',
    example: '2023-03-23T12:34:56.789Z',
  })
  @IsDateString()
  @IsNotEmpty()
  timestamp: string;

  @ApiProperty({
    description: 'Статус базы данных',
    type: DatabaseStatus,
  })
  @IsObject()
  @ValidateNested()
  @Type(() => DatabaseStatus)
  database: DatabaseStatus;
}
