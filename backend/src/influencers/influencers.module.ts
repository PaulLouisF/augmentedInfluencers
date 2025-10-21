import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InfluencersService } from './influencers.service';
import { InfluencersController } from './influencers.controller';
import { Influencer } from '../database/entities/influencer.entity';
import { SocialMediaAccount } from '../database/entities/social-media-account.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Influencer, SocialMediaAccount])],
  controllers: [InfluencersController],
  providers: [InfluencersService],
  exports: [InfluencersService],
})
export class InfluencersModule {}
