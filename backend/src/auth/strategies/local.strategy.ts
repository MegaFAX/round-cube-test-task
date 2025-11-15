import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Strategy } from 'passport-local';

import { UserPayload } from '../interfaces/user.interface';
import { AuthService } from '../services/auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectPinoLogger(LocalStrategy.name)
    private readonly logger: PinoLogger,
    private readonly authService: AuthService,
  ) {
    super({
      usernameField: 'username',
      passwordField: 'password',
    });
  }

  async validate(username: string, password: string): Promise<UserPayload> {
    try {
      this.logger.debug({ username }, 'Попытка аутентификации');

      const user = await this.authService.validateUser(username, password);

      if (!user) {
        this.logger.warn({ username }, 'Неверный пароль');
        throw new UnauthorizedException('Неверный пароль');
      }

      this.logger.debug({ userId: user.id, username: user.username }, 'Пользователь успешно аутентифицирован');

      return user;
    } catch (error) {
      this.logger.error({ err: error, username }, 'Ошибка аутентификации');
      throw new UnauthorizedException('Ошибка при входе в систему');
    }
  }
}
