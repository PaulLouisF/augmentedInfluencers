import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Influencer } from './entities/influencer.entity';
import { SocialMediaAccount } from './entities/social-media-account.entity';
import { StrategyPlan } from './entities/strategy-plan.entity';
import { GeneratedContent } from './entities/generated-content.entity';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'sqlite',
  database: process.env.DATABASE_PATH || './database.sqlite',
  entities: [Influencer, SocialMediaAccount, StrategyPlan, GeneratedContent],
  synchronize: true, // Auto-create tables (disable in production)
  logging: process.env.NODE_ENV === 'development',
};
