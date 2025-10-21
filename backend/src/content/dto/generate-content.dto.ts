import { IsString, IsNotEmpty, IsUUID, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ContentType } from '../../database/entities/generated-content.entity';

export class GenerateContentDto {
  @IsUUID()
  @IsNotEmpty()
  strategyPlanId: string;

  @IsEnum(ContentType)
  @IsOptional()
  contentType?: ContentType;

  @IsString()
  @IsOptional()
  customPrompt?: string;
}

export class ScheduleContentDto {
  @IsUUID()
  @IsNotEmpty()
  contentId: string;

  @IsDateString()
  @IsNotEmpty()
  scheduledDate: string;
}

export class UpdateContentDto {
  @IsString()
  @IsOptional()
  caption?: string;

  @IsDateString()
  @IsOptional()
  scheduledDate?: string;
}
