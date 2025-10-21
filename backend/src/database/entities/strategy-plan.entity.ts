import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Influencer } from './influencer.entity';
import { GeneratedContent } from './generated-content.entity';

@Entity('strategy_plans')
export class StrategyPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  influencerId: string;

  @ManyToOne(() => Influencer, influencer => influencer.strategyPlans, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencerId' })
  influencer: Influencer;

  @Column('text')
  postingFrequency: string;

  @Column('text')
  contentTypes: string;

  @Column('text')
  targetAudience: string;

  @Column('text')
  goals: string;

  @Column('text', { nullable: true })
  additionalNotes: string;

  @Column({ default: false })
  isApproved: boolean;

  @OneToMany(() => GeneratedContent, content => content.strategyPlan, { cascade: true })
  generatedContents: GeneratedContent[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
