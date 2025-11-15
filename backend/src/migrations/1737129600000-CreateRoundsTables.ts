import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateRoundsTables1737129600000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'rounds',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'start_date',
            type: 'timestamp',
            isNullable: false,
          },
          {
            name: 'end_date',
            type: 'timestamp',
            isNullable: false,
          },
          {
            name: 'total_taps',
            type: 'int',
            default: 0,
          },
          {
            name: 'total_score',
            type: 'int',
            default: 0,
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'rounds',
      new TableIndex({
        name: 'IDX_rounds_start_date',
        columnNames: ['start_date'],
      }),
    );

    await queryRunner.createIndex(
      'rounds',
      new TableIndex({
        name: 'IDX_rounds_end_date',
        columnNames: ['end_date'],
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'round_participants',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'round_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'taps',
            type: 'int',
            default: 0,
          },
          {
            name: 'score',
            type: 'int',
            default: 0,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'round_participants',
      new TableIndex({
        name: 'IDX_round_participants_round_user',
        columnNames: ['round_id', 'user_id'],
        isUnique: true,
      }),
    );

    await queryRunner.createForeignKey(
      'round_participants',
      new TableForeignKey({
        columnNames: ['round_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'rounds',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'round_participants',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('round_participants');
    const foreignKeyRound = table?.foreignKeys.find((fk) => fk.columnNames.indexOf('round_id') !== -1);
    const foreignKeyUser = table?.foreignKeys.find((fk) => fk.columnNames.indexOf('user_id') !== -1);

    if (foreignKeyRound) {
      await queryRunner.dropForeignKey('round_participants', foreignKeyRound);
    }
    if (foreignKeyUser) {
      await queryRunner.dropForeignKey('round_participants', foreignKeyUser);
    }

    await queryRunner.dropTable('round_participants');
    await queryRunner.dropTable('rounds');
  }
}
