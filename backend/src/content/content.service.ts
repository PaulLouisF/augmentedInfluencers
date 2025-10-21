import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { GeneratedContent, ContentType, ContentStatus } from '../database/entities/generated-content.entity';
import { StrategyPlan } from '../database/entities/strategy-plan.entity';
import { GenerateContentDto, ScheduleContentDto, UpdateContentDto } from './dto/generate-content.dto';

@Injectable()
export class ContentService {
  private readonly blackboxApiKey: string;
  private readonly blackboxApiUrl: string;
  private readonly uploadDir: string;

  constructor(
    @InjectRepository(GeneratedContent)
    private contentRepository: Repository<GeneratedContent>,
    @InjectRepository(StrategyPlan)
    private strategyRepository: Repository<StrategyPlan>,
    private configService: ConfigService,
  ) {
    this.blackboxApiKey = this.configService.get<string>('BLACKBOX_API_KEY');
    this.blackboxApiUrl = this.configService.get<string>('BLACKBOX_API_URL');
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR') || './uploads';
    
    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async generateContent(generateContentDto: GenerateContentDto): Promise<GeneratedContent> {
    const strategy = await this.strategyRepository.findOne({
      where: { id: generateContentDto.strategyPlanId },
      relations: ['influencer'],
    });

    if (!strategy) {
      throw new NotFoundException(`Strategy with ID ${generateContentDto.strategyPlanId} not found`);
    }

    if (!strategy.isApproved) {
      throw new Error('Strategy must be approved before generating content');
    }

    // Determine content type
    const contentType = generateContentDto.contentType || ContentType.IMAGE;

    // Generate caption using Blackbox API
    const caption = await this.generateCaption(strategy, generateContentDto.customPrompt);

    // Generate image using Blackbox API (if available) or placeholder
    const mediaUrl = await this.generateMedia(strategy, caption, contentType);

    const content = this.contentRepository.create({
      strategyPlanId: strategy.id,
      contentType,
      caption,
      mediaUrl,
      status: ContentStatus.PENDING,
    });

    return this.contentRepository.save(content);
  }

  private async generateCaption(strategy: StrategyPlan, customPrompt?: string): Promise<string> {
    const prompt = customPrompt || this.createCaptionPrompt(strategy);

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
          max_tokens: 500,
          temperature: 0.8,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.blackboxApiKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('Blackbox API Error:', error.response?.data || error.message);
      return `Check out this amazing content! 🌟\n\n#${strategy.influencer.activity.replace(/\s+/g, '')} #content #socialmedia`;
    }
  }

  private createCaptionPrompt(strategy: StrategyPlan): string {
    return `You are a social media content creator. Create an engaging Instagram caption for an influencer with the following profile:

Name: ${strategy.influencer.name}
Activity: ${strategy.influencer.activity}
Target Audience: ${strategy.targetAudience}
Content Strategy: ${strategy.contentTypes}

Create a captivating caption that:
1. Hooks the audience in the first line
2. Provides value or entertainment
3. Includes relevant hashtags (5-10)
4. Encourages engagement (likes, comments, shares)
5. Matches the influencer's niche and tone

Keep it authentic and engaging. Maximum 150 words.`;
  }

  private async generateMedia(strategy: StrategyPlan, caption: string, contentType: ContentType): Promise<string> {
    const filename = `content_${Date.now()}.jpg`;
    const filepath = path.join(this.uploadDir, filename);
    
    // Extract keywords from caption and activity for relevant image search
    const keywords = this.extractKeywords(caption, strategy.influencer.activity);
    console.log('Generating image for keywords:', keywords);
    
    try {
      // Try to get a relevant image from Unsplash (free, no API key needed for basic use)
      const searchQuery = encodeURIComponent(keywords);
      const unsplashUrl = `https://source.unsplash.com/1080x1080/?${searchQuery}`;
      
      console.log('Fetching image from Unsplash:', searchQuery);
      const imageResponse = await axios.get(unsplashUrl, { 
        responseType: 'arraybuffer',
        timeout: 15000,
        maxRedirects: 5
      });
      
      fs.writeFileSync(filepath, imageResponse.data);
      console.log('✅ AI-relevant image saved successfully:', filepath);
      
      return `/uploads/${filename}`;
    } catch (error) {
      console.error('Unsplash image fetch error:', error.message);
      
      // Fallback: Try Picsum (Lorem Picsum) for random professional images
      try {
        const picsumUrl = `https://picsum.photos/1080/1080`;
        console.log('Trying fallback: Picsum random image');
        const fallbackResponse = await axios.get(picsumUrl, { 
          responseType: 'arraybuffer',
          timeout: 10000 
        });
        fs.writeFileSync(filepath, fallbackResponse.data);
        console.log('✅ Fallback image saved:', filepath);
        return `/uploads/${filename}`;
      } catch (fallbackError) {
        console.error('Fallback image failed:', fallbackError.message);
        
        // Ultimate fallback: placeholder with text
        try {
          const activity = encodeURIComponent(strategy.influencer.activity.substring(0, 30));
          const placeholderUrl = `https://placehold.co/1080x1080/667eea/ffffff/png?text=${activity}`;
          const placeholderResponse = await axios.get(placeholderUrl, { responseType: 'arraybuffer' });
          fs.writeFileSync(filepath, placeholderResponse.data);
          console.log('✅ Placeholder image saved:', filepath);
          return `/uploads/${filename}`;
        } catch (placeholderError) {
          console.error('All image generation methods failed');
          return null;
        }
      }
    }
  }

  private extractKeywords(caption: string, activity: string): string {
    // Extract meaningful keywords from caption and activity
    const words = caption.toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Remove punctuation
      .split(/\s+/)
      .filter(word => word.length > 4) // Only words longer than 4 chars
      .filter(word => !['about', 'these', 'their', 'there', 'where', 'which', 'would', 'could', 'should'].includes(word));
    
    // Combine activity with top keywords from caption
    const topKeywords = words.slice(0, 3).join(',');
    const activityKeyword = activity.toLowerCase().replace(/\s+/g, ',');
    
    return `${activityKeyword},${topKeywords}`.substring(0, 100);
  }

  async findByStrategy(strategyPlanId: string): Promise<GeneratedContent[]> {
    return this.contentRepository.find({
      where: { strategyPlanId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<GeneratedContent> {
    const content = await this.contentRepository.findOne({
      where: { id },
      relations: ['strategyPlan', 'strategyPlan.influencer'],
    });

    if (!content) {
      throw new NotFoundException(`Content with ID ${id} not found`);
    }

    return content;
  }

  async schedule(scheduleContentDto: ScheduleContentDto): Promise<GeneratedContent> {
    const content = await this.findOne(scheduleContentDto.contentId);
    content.scheduledDate = new Date(scheduleContentDto.scheduledDate);
    content.status = ContentStatus.SCHEDULED;
    return this.contentRepository.save(content);
  }

  async update(id: string, updateContentDto: UpdateContentDto): Promise<GeneratedContent> {
    const content = await this.findOne(id);
    
    if (updateContentDto.caption) {
      content.caption = updateContentDto.caption;
    }
    
    if (updateContentDto.scheduledDate) {
      content.scheduledDate = new Date(updateContentDto.scheduledDate);
      content.status = ContentStatus.SCHEDULED;
    }
    
    return this.contentRepository.save(content);
  }

  async markAsPosted(id: string, instagramPostId?: string): Promise<GeneratedContent> {
    const content = await this.findOne(id);
    content.status = ContentStatus.POSTED;
    if (instagramPostId) {
      content.instagramPostId = instagramPostId;
    }
    return this.contentRepository.save(content);
  }

  async markAsFailed(id: string, errorMessage: string): Promise<GeneratedContent> {
    const content = await this.findOne(id);
    content.status = ContentStatus.FAILED;
    content.errorMessage = errorMessage;
    return this.contentRepository.save(content);
  }

  async remove(id: string): Promise<void> {
    const content = await this.findOne(id);
    
    // Delete associated media file if exists
    if (content.mediaUrl && fs.existsSync(content.mediaUrl)) {
      fs.unlinkSync(content.mediaUrl);
    }
    
    await this.contentRepository.remove(content);
  }

  async getPendingScheduledContent(): Promise<GeneratedContent[]> {
    const now = new Date();
    return this.contentRepository
      .createQueryBuilder('content')
      .where('content.status = :status', { status: ContentStatus.SCHEDULED })
      .andWhere('content.scheduledDate <= :now', { now })
      .getMany();
  }
}
