import { Controller, Get, Post, Body, Patch, Param, Delete, ValidationPipe } from '@nestjs/common';
import { StrategyService } from './strategy.service';
import { GenerateStrategyDto, UpdateStrategyDto } from './dto/generate-strategy.dto';

@Controller('strategy')
export class StrategyController {
  constructor(private readonly strategyService: StrategyService) {}

  @Post('generate')
  generate(@Body(ValidationPipe) generateStrategyDto: GenerateStrategyDto) {
    return this.strategyService.generateStrategy(generateStrategyDto);
  }

  @Get('influencer/:influencerId')
  findByInfluencer(@Param('influencerId') influencerId: string) {
    return this.strategyService.findByInfluencer(influencerId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.strategyService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body(ValidationPipe) updateStrategyDto: UpdateStrategyDto) {
    return this.strategyService.update(id, updateStrategyDto);
  }

  @Post(':id/approve')
  approve(@Param('id') id: string) {
    return this.strategyService.approve(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.strategyService.remove(id);
  }
}
