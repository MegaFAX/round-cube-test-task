import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

import { TokensService } from './tokens.service';
import { User } from '../../users/entities/user.entity';
import { UsersService } from '../../users/services/users.service';
import { AuthResponse } from '../responses/auth.response';

type Nullable<T> = T | null;

@Injectable()
export class AuthService {
  private readonly accessAgeMs: number;
  private readonly refreshAgeMs: number;
  private readonly isProduction: boolean;
  private readonly cookieName: string;
  private readonly cookieDomain: string;

  constructor(
    @InjectPinoLogger(AuthService.name)
    private readonly logger: PinoLogger,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly tokensService: TokensService,
  ) {
    this.accessAgeMs = this.configService.get<number>('ACCESS_TOKEN_AGE_MS', 15 * 60 * 1000);
    this.refreshAgeMs = this.configService.get<number>('REFRESH_TOKEN_AGE_MS', 30 * 24 * 60 * 60 * 1000);
    this.isProduction = this.configService.get('NODE_ENV', 'development') === 'production';
    this.cookieName = this.configService.get('REFRESH_TOKEN_COOKIE_NAME', 'refresh_token');
    this.cookieDomain = this.configService.get('COOKIE_DOMAIN', '');
  }

  getCookieName(): string {
    return this.cookieName;
  }

  getCookieDomain(): string {
    return this.cookieDomain;
  }

  getRefreshAgeMs(): number {
    return this.refreshAgeMs;
  }

  async validateUser(username: string, password: string): Promise<Nullable<User>> {
    try {
      let user = await this.usersService.findByUsername(username);

      if (!user) {
        this.logger.debug({ username }, 'Пользователь не найден, создаем нового');
        try {
          user = await this.usersService.createUser({ username, password });
          this.logger.info({ userId: user.id, username }, 'Пользователь создан');

          return user;
        } catch (error) {
          this.logger.error({ err: error, username }, 'Ошибка при создании пользователя');

          return null;
        }
      }

      const isPasswordValid = await this.usersService.validatePassword(user, password);
      if (!isPasswordValid) {
        this.logger.warn({ username }, 'Неверный пароль');

        return null;
      }

      return user;
    } catch (error) {
      this.logger.error({ err: error, username }, 'Ошибка при валидации пользователя');

      return null;
    }
  }

  async login(userId: string): Promise<AuthResponse> {
    this.logger.debug({ userId }, 'Пользователь входит в систему');

    return this.generateTokens(userId);
  }

  public async refreshTokensByRefreshToken(refreshToken: string): Promise<AuthResponse | null> {
    this.logger.debug({ refreshToken }, 'Обновление токенов по refresh токену');

    const userId = await this.tokensService.find(refreshToken);

    if (!userId) {
      this.logger.warn({ refreshToken }, 'Refresh токен не найден или истек');

      return null;
    }

    await this.tokensService.destroy(refreshToken);

    return this.generateTokens(userId);
  }

  public async logout(refreshToken: string): Promise<void> {
    if (refreshToken) {
      await this.tokensService.destroy(refreshToken);
      this.logger.debug({ refreshToken }, 'Пользователь вышел из системы');
    }
  }

  private async generateTokens(userId: string): Promise<AuthResponse> {
    this.logger.debug({ userId }, 'Генерация токенов доступа');

    const payload = {
      sub: userId,
    };

    const expiresInSeconds = Math.floor(this.accessAgeMs / 1000);

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: `${expiresInSeconds}s`,
    });

    const refreshToken = await this.tokensService.generateRefreshToken(userId, this.refreshAgeMs);

    this.logger.debug({ userId }, 'Токены сгенерированы');
    return { accessToken, refreshToken };
  }
}
