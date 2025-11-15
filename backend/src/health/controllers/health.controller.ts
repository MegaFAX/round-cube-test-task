import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiExcludeController, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthCheckService, HealthCheckResult, TypeOrmHealthIndicator, HealthCheck } from '@nestjs/terminus';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

@ApiTags('health')
@ApiExcludeController()
@Controller('health')
export class HealthController {
  constructor(
    @InjectPinoLogger(HealthController.name)
    private readonly logger: PinoLogger,
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Проверка работоспособности приложения' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Приложение работает корректно',
  })
  @ApiResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'Проблемы с работоспособностью приложения',
  })
  async checkHealth(): Promise<HealthCheckResult> {
    return this.health.check([async () => this.db.pingCheck('database', { timeout: 5000 })]);
  }
}
