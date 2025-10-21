import { IsString, IsNotEmpty, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSocialMediaAccountDto {
  @IsString()
  @IsNotEmpty()
  platform: string;

  @IsString()
  @IsNotEmpty()
  profileUrl: string;

  @IsString()
  @IsOptional()
  accessToken?: string;
}

export class CreateInfluencerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  activity: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSocialMediaAccountDto)
  socialMediaAccounts: CreateSocialMediaAccountDto[];
}
