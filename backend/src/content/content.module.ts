import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContentService } from './content.service';
import { ContentController } from './content.controller';
import { GeneratedContent } from '../database/entities/generated-content.entity';
import { StrategyPlan } from '../database/entities/strategy-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GeneratedContent, StrategyPlan])],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
