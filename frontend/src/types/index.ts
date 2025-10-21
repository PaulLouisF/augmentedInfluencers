export enum SocialPlatform {
  INSTAGRAM = 'instagram',
  TIKTOK = 'tiktok',
  FACEBOOK = 'facebook',
  TWITTER = 'twitter',
  YOUTUBE = 'youtube',
}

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

export interface SocialMediaAccount {
  id: string;
  influencerId: string;
  platform: SocialPlatform;
  profileUrl: string;
  accessToken?: string;
  isActive: boolean;
}

export interface Influencer {
  id: string;
  name: string;
  activity: string;
  description: string;
  isActive: boolean;
  socialMediaAccounts: SocialMediaAccount[];
  createdAt: string;
  updatedAt: string;
}

export interface StrategyPlan {
  id: string;
  influencerId: string;
  postingFrequency: string;
  contentTypes: string[];
  targetAudience: string;
  goals: string;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedContent {
  id: string;
  strategyPlanId: string;
  contentType: ContentType;
  caption: string;
  mediaUrl?: string;
  scheduledDate?: string;
  status: ContentStatus;
  createdAt: string;
}

export interface CreateInfluencerDto {
  name: string;
  activity: string;
  description: string;
  socialMediaAccounts: {
    platform: SocialPlatform;
    profileUrl: string;
  }[];
}

export interface GenerateStrategyDto {
  influencerId: string;
  goals?: string;
  targetAudience?: string;
}

export interface GenerateContentDto {
  strategyPlanId: string;
  contentType: ContentType;
  scheduledDate?: string;
}
