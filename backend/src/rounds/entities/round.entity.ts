import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';

import { RoundParticipant } from './round-participant.entity';

@Entity('rounds')
export class Round {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'timestamp', name: 'start_date' })
  startDate: Date;

  @Column({ type: 'timestamp', name: 'end_date' })
  endDate: Date;

  @Column({ type: 'int', default: 0, name: 'total_taps' })
  totalTaps: number;

  @Column({ type: 'int', default: 0, name: 'total_score' })
  totalScore: number;

  @OneToMany(() => RoundParticipant, (participant) => participant.round)
  participants: RoundParticipant[];
}
