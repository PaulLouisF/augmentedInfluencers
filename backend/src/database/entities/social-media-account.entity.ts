import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Influencer } from './influencer.entity';

export enum SocialPlatform {
  INSTAGRAM = 'instagram',
  TIKTOK = 'tiktok',
  FACEBOOK = 'facebook',
  TWITTER = 'twitter',
  YOUTUBE = 'youtube',
}

@Entity('social_media_accounts')
export class SocialMediaAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  influencerId: string;

  @ManyToOne(() => Influencer, influencer => influencer.socialMediaAccounts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'influencerId' })
  influencer: Influencer;

  @Column({
    type: 'text',
    enum: SocialPlatform,
  })
  platform: SocialPlatform;

  @Column()
  profileUrl: string;

  @Column({ nullable: true })
  accessToken: string;

  @Column({ default: true })
  isActive: boolean;
}
