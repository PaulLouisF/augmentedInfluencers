import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { StrategyPlan } from './strategy-plan.entity';

export enum ContentStatus {
  PENDING = 'pending',
  SCHEDULED = 'scheduled',
  POSTED = 'posted',
  FAILED = 'failed',
}

export enum ContentType {
  IMAGE = 'image',
  VIDEO = 'video',
  CAROUSEL = 'carousel',
}

@Entity('generated_contents')
export class GeneratedContent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  strategyPlanId: string;

  @ManyToOne(() => StrategyPlan, strategy => strategy.generatedContents, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'strategyPlanId' })
  strategyPlan: StrategyPlan;

  @Column({
    type: 'text',
    enum: ContentType,
  })
  contentType: ContentType;

  @Column('text')
  caption: string;

  @Column({ nullable: true })
  mediaUrl: string;

  @Column({ nullable: true })
  scheduledDate: Date;

  @Column({
    type: 'text',
    enum: ContentStatus,
    default: ContentStatus.PENDING,
  })
  status: ContentStatus;

  @Column({ nullable: true })
  instagramPostId: string;

  @Column('text', { nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
