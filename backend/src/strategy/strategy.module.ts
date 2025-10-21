import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StrategyService } from './strategy.service';
import { StrategyController } from './strategy.controller';
import { StrategyPlan } from '../database/entities/strategy-plan.entity';
import { Influencer } from '../database/entities/influencer.entity';

@Module({
  imports: [TypeOrmModule.forFeature([StrategyPlan, Influencer])],
  controllers: [StrategyController],
  providers: [StrategyService],
  exports: [StrategyService],
})
export class StrategyModule {}
