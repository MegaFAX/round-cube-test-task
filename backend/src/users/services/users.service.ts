import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Repository } from 'typeorm';

import { ConflictError } from '../../app/errors/conflict.error';
import { User } from '../entities/user.entity';
import { CreateUserData } from '../interfaces/create-user-data.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectPinoLogger(UsersService.name)
    private readonly logger: PinoLogger,
  ) {}

  private determineRole(username: string): string {
    if (username === 'admin') {
      return 'admin';
    }
    if (username === 'Никита') {
      return 'nikita';
    }
    return 'survivor';
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { username } });
  }

  async createUser(userData: CreateUserData): Promise<User> {
    const existingUser = await this.findByUsername(userData.username);

    if (existingUser) {
      throw new ConflictError(`Пользователь с именем ${userData.username} уже существует`);
    }

    this.logger.debug({ username: userData.username }, 'Создание нового пользователя');

    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const role = this.determineRole(userData.username);

    const newUser = this.usersRepository.create({
      username: userData.username,
      password: hashedPassword,
      role,
    });

    const savedUser = await this.usersRepository.save(newUser);
    this.logger.debug({ userId: savedUser.id, username: savedUser.username, role }, 'Пользователь создан');

    return savedUser;
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}
