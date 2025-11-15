import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { v4 as uuid } from 'uuid';

import { CreateToken } from '../interfaces/create-token.interface';

@Injectable()
export class TokensService {
  constructor(
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {}

  async create(dto: CreateToken): Promise<void> {
    await this.cacheManager.set(dto.id, dto.userId, dto.expiresInMs);
  }

  async find(key: string): Promise<string> {
    return this.cacheManager.get<string>(key);
  }

  async destroy(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  async generateRefreshToken(userId: string, expiresInMs: number): Promise<string> {
    const tokenId = uuid();

    await this.create({
      id: tokenId,
      userId,
      expiresInMs,
    });

    return tokenId;
  }
}
