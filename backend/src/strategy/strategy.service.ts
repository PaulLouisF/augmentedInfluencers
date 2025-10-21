import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { StrategyPlan } from '../database/entities/strategy-plan.entity';
import { Influencer } from '../database/entities/influencer.entity';
import { GenerateStrategyDto, UpdateStrategyDto } from './dto/generate-strategy.dto';

@Injectable()
export class StrategyService {
  private readonly blackboxApiKey: string;
  private readonly blackboxApiUrl: string;

  constructor(
    @InjectRepository(StrategyPlan)
    private strategyRepository: Repository<StrategyPlan>,
    @InjectRepository(Influencer)
    private influencerRepository: Repository<Influencer>,
    private configService: ConfigService,
  ) {
    this.blackboxApiKey = this.configService.get<string>('BLACKBOX_API_KEY');
    this.blackboxApiUrl = this.configService.get<string>('BLACKBOX_API_URL');
  }

  async generateStrategy(generateStrategyDto: GenerateStrategyDto): Promise<StrategyPlan> {
    const influencer = await this.influencerRepository.findOne({
      where: { id: generateStrategyDto.influencerId },
      relations: ['socialMediaAccounts'],
    });

    if (!influencer) {
      throw new NotFoundException(`Influencer with ID ${generateStrategyDto.influencerId} not found`);
    }

    // Create prompt for Blackbox API
    const prompt = this.createStrategyPrompt(influencer);

    // Call Blackbox API
    const strategyContent = await this.callBlackboxAPI(prompt);

    // Parse the response and create strategy plan
    const parsedStrategy = this.parseStrategyResponse(strategyContent);

    const strategy = this.strategyRepository.create({
      influencerId: influencer.id,
      postingFrequency: this.normalizeToString(parsedStrategy.postingFrequency, 'Post 3-5 times per week'),
      contentTypes: this.normalizeToString(parsedStrategy.contentTypes, 'Mix of images, videos, and stories'),
      targetAudience: this.normalizeToString(parsedStrategy.targetAudience, 'Engaged followers interested in the niche'),
      goals: this.normalizeToString(parsedStrategy.goals, 'Increase engagement and grow follower base'),
      additionalNotes: this.normalizeToString(parsedStrategy.additionalNotes, ''),
      isApproved: false,
    });

    return this.strategyRepository.save(strategy);
  }

  private createStrategyPrompt(influencer: Influencer): string {
    const platforms = influencer.socialMediaAccounts.map(acc => acc.platform).join(', ');
    
    return `Create a detailed social media content strategy for this influencer:

Name: ${influencer.name}
Niche: ${influencer.activity}
About: ${influencer.description}
Platforms: ${platforms}

Provide specific, actionable recommendations in this exact format:

POSTING FREQUENCY:
[Provide specific posting schedule for each platform, e.g., "Instagram: 5-7 posts per week, TikTok: Daily videos, YouTube: 2-3 videos per week"]

CONTENT TYPES:
[List specific content formats they should create, e.g., "Tutorial videos, Behind-the-scenes stories, Product reviews, Q&A sessions, Trending challenges"]

TARGET AUDIENCE:
[Describe their ideal audience demographics and interests, e.g., "Ages 18-35, interested in fitness and wellness, active on Instagram and TikTok, looking for workout inspiration"]

GOALS:
[List 3-5 specific, measurable goals, e.g., "Reach 100K followers in 6 months, Achieve 5% engagement rate, Partner with 3 major brands, Launch merchandise line"]

ADDITIONAL NOTES:
[Provide extra tips for growth, e.g., "Focus on consistency, engage with comments within first hour, collaborate with similar creators, use trending audio"]

Be specific and actionable. Avoid generic advice.`;
  }

  private async callBlackboxAPI(prompt: string): Promise<string> {
    try {
      const response = await axios.post(
        `${this.blackboxApiUrl}/chat/completions`,
        {
          model: 'mistralai/mistral-7b-instruct:free',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          max_tokens: 2000,
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.blackboxApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      console.error('Blackbox API Error:', error.response?.data || error.message);
      throw new Error('Failed to generate strategy from Blackbox API');
    }
  }

  private parseStrategyResponse(content: string): any {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // If no JSON found, create a structured response from the text
      return {
        postingFrequency: this.extractSection(content, 'Posting Frequency') || 'Post 3-5 times per week',
        contentTypes: this.extractSection(content, 'Content Types') || 'Mix of images, videos, and stories',
        targetAudience: this.extractSection(content, 'Target Audience') || 'Engaged followers interested in the niche',
        goals: this.extractSection(content, 'Goals') || 'Increase engagement and grow follower base',
        additionalNotes: this.extractSection(content, 'Additional Notes') || content,
      };
    } catch (error) {
      // Fallback if parsing fails
      return {
        postingFrequency: 'Post 3-5 times per week',
        contentTypes: 'Mix of images, videos, and stories',
        targetAudience: 'Engaged followers interested in the niche',
        goals: 'Increase engagement and grow follower base',
        additionalNotes: content,
      };
    }
  }

  private normalizeToString(value: any, defaultValue: string): string {
    if (typeof value === 'string') {
      return value;
    }
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    if (typeof value === 'object' && value !== null) {
      // If it's an object, extract values
      const values = Object.values(value).filter(v => typeof v === 'string' || typeof v === 'number');
      if (values.length > 0) {
        return values.join(', ');
      }
      // If values are not simple types, try keys
      const keys = Object.keys(value);
      if (keys.length > 0) {
        return keys.join(', ');
      }
    }
    return defaultValue;
  }

  private extractSection(content: string, sectionName: string): string {
    const regex = new RegExp(`${sectionName}:?\\s*([^\\n]+(?:\\n(?!\\d+\\.|[A-Z][a-z]+:)[^\\n]+)*)`, 'i');
    const match = content.match(regex);
    return match ? match[1].trim() : '';
  }

  async findByInfluencer(influencerId: string): Promise<StrategyPlan[]> {
    return this.strategyRepository.find({
      where: { influencerId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<StrategyPlan> {
    const strategy = await this.strategyRepository.findOne({
      where: { id },
      relations: ['influencer'],
    });

    if (!strategy) {
      throw new NotFoundException(`Strategy with ID ${id} not found`);
    }

    return strategy;
  }

  async update(id: string, updateStrategyDto: UpdateStrategyDto): Promise<StrategyPlan> {
    const strategy = await this.findOne(id);
    Object.assign(strategy, updateStrategyDto);
    return this.strategyRepository.save(strategy);
  }

  async approve(id: string): Promise<StrategyPlan> {
    const strategy = await this.findOne(id);
    strategy.isApproved = true;
    return this.strategyRepository.save(strategy);
  }

  async remove(id: string): Promise<void> {
    const strategy = await this.findOne(id);
    await this.strategyRepository.remove(strategy);
  }
}
