import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';

config();

const configService = new ConfigService();

// Создаем и экспортируем DataSource для TypeORM
export default new DataSource({
  type: 'postgres',
  host: configService.get('DB_HOST', 'postgres'),
  port: parseInt(configService.get('DB_PORT', '5432')),
  username: configService.get('DB_USERNAME', 'postgres'),
  password: configService.get('DB_PASSWORD', 'postgres'),
  database: configService.get('DB_DATABASE', 'jettonfun'),
  entities: ['src/**/*.entity{.ts,.js}'],
  migrations: ['src/migrations/**/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  logging: configService.get('NODE_ENV') === 'development',
  synchronize: false,
  migrationsRun: false,
  migrationsTransactionMode: 'each',
});
