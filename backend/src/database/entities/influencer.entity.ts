import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { SocialMediaAccount } from './social-media-account.entity';
import { StrategyPlan } from './strategy-plan.entity';

@Entity('influencers')
export class Influencer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  activity: string;

  @Column('text')
  description: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => SocialMediaAccount, account => account.influencer, { cascade: true })
  socialMediaAccounts: SocialMediaAccount[];

  @OneToMany(() => StrategyPlan, strategy => strategy.influencer, { cascade: true })
  strategyPlans: StrategyPlan[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
