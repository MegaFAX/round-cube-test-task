import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { UsersService } from '../../users/services/users.service';
import { UserPayload } from '../interfaces/user.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectPinoLogger(JwtStrategy.name)
    private readonly logger: PinoLogger,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'supersecret'),
    });
  }

  async validate(payload: { sub: string }): Promise<UserPayload> {
    const userId = payload.sub;

    this.logger.debug({ userId, payload }, 'Проверка JWT токена');

    try {
      const user = await this.usersService.findById(userId);

      if (!user) {
        this.logger.warn({ userId }, 'Пользователь не найден при валидации JWT');
        throw new UnauthorizedException(`Пользователь с ID ${userId} не найден`);
      }

      this.logger.debug({ userId, username: user.username }, 'JWT токен валидирован');

      return user;
    } catch (error) {
      this.logger.error({ err: error, userId }, 'Ошибка валидации JWT');
      throw new UnauthorizedException('Ошибка при входе в систему');
    }
  }
}
