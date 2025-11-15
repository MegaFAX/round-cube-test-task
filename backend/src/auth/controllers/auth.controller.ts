import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  HttpStatus,
  HttpCode,
  Res,
  UnauthorizedException,
  Delete,
  Get,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags, ApiCookieAuth, ApiBearerAuth } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';

import { User } from '../../users/entities/user.entity';
import { GetUser } from '../decorators/get-user.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { LocalAuthGuard } from '../guards/local-auth.guard';
import { UserPayload } from '../interfaces/user.interface';
import { LoginRequest } from '../requests/login.request';
import { AuthResponse } from '../responses/auth.response';
import { MeResponse } from '../responses/me.response';
import { AuthService } from '../services/auth.service';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(
    @InjectPinoLogger(AuthController.name)
    private readonly logger: PinoLogger,
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Авторизация по username и password. Если пользователя нет - создается автоматически' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Успешная авторизация',
    type: AuthResponse,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Неверный пароль (пользователь существует, но пароль неверный)',
  })
  async login(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() _request: LoginRequest,
  ): Promise<AuthResponse> {
    const user = req.user as UserPayload;
    this.logger.debug({ userId: user.id }, 'Запрос на вход в систему');

    const authResult = await this.authService.login(user.id);

    res.cookie(this.authService.getCookieName(), authResult.refreshToken, {
      httpOnly: true,
      path: '/api/auth',
      maxAge: this.authService.getRefreshAgeMs(),
      secure: true,
      sameSite: 'none',
      domain: this.authService.getCookieDomain(),
    });

    delete authResult.refreshToken;

    return authResult;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Обновление токенов авторизации' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Токены успешно обновлены',
    type: AuthResponse,
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Неверный или истекший токен' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    const refreshToken = req.cookies[this.authService.getCookieName()];

    if (!refreshToken) {
      throw new UnauthorizedException('Отсутствует refresh токен');
    }

    const authResult = await this.authService.refreshTokensByRefreshToken(refreshToken);

    if (!authResult) {
      throw new UnauthorizedException('Неверный или истекший токен');
    }

    res.cookie(this.authService.getCookieName(), authResult.refreshToken, {
      httpOnly: true,
      path: '/api/auth',
      maxAge: this.authService.getRefreshAgeMs(),
      secure: true,
      sameSite: 'none',
      domain: this.authService.getCookieDomain(),
    });

    delete authResult.refreshToken;

    return authResult;
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Получить информацию о текущем пользователе' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Информация о пользователе',
    type: MeResponse,
  })
  async getMe(@GetUser() user: User): Promise<MeResponse> {
    return {
      id: user.id,
      username: user.username,
      role: user.role,
    };
  }

  @Delete('logout')
  @HttpCode(HttpStatus.OK)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Выход из системы' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Успешный выход из системы',
  })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const refreshToken = req.cookies[this.authService.getCookieName()];

    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    res.clearCookie(this.authService.getCookieName(), {
      path: '/api/auth',
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      domain: this.authService.getCookieDomain(),
    });
  }
}
