import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class GenerateStrategyDto {
  @IsUUID()
  @IsNotEmpty()
  influencerId: string;
}

export class UpdateStrategyDto {
  @IsString()
  postingFrequency?: string;

  @IsString()
  contentTypes?: string;

  @IsString()
  targetAudience?: string;

  @IsString()
  goals?: string;

  @IsString()
  additionalNotes?: string;
}

export class ApproveStrategyDto {
  @IsUUID()
  @IsNotEmpty()
  strategyId: string;
}
