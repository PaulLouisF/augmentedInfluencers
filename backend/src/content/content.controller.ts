import { Controller, Get, Post, Body, Patch, Param, Delete, ValidationPipe } from '@nestjs/common';
import { ContentService } from './content.service';
import { GenerateContentDto, ScheduleContentDto, UpdateContentDto } from './dto/generate-content.dto';

@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post('generate')
  generate(@Body(ValidationPipe) generateContentDto: GenerateContentDto) {
    return this.contentService.generateContent(generateContentDto);
  }

  @Get('strategy/:strategyPlanId')
  findByStrategy(@Param('strategyPlanId') strategyPlanId: string) {
    return this.contentService.findByStrategy(strategyPlanId);
  }

  @Get('scheduled')
  getPendingScheduled() {
    return this.contentService.getPendingScheduledContent();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contentService.findOne(id);
  }

  @Post('schedule')
  schedule(@Body(ValidationPipe) scheduleContentDto: ScheduleContentDto) {
    return this.contentService.schedule(scheduleContentDto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body(ValidationPipe) updateContentDto: UpdateContentDto) {
    return this.contentService.update(id, updateContentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.contentService.remove(id);
  }
}
