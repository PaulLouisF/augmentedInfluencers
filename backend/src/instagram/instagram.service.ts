import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron, CronExpression } from '@nestjs/schedule';
import axios from 'axios';
import * as fs from 'fs';
import { ContentService } from '../content/content.service';

@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);
  private readonly instagramAppId: string;
  private readonly instagramAppSecret: string;
  private readonly instagramAccessToken: string;

  constructor(
    private configService: ConfigService,
    private contentService: ContentService,
  ) {
    this.instagramAppId = this.configService.get<string>('INSTAGRAM_APP_ID');
    this.instagramAppSecret = this.configService.get<string>('INSTAGRAM_APP_SECRET');
    this.instagramAccessToken = this.configService.get<string>('INSTAGRAM_ACCESS_TOKEN');
  }

  // Run every hour to check for scheduled posts
  @Cron(CronExpression.EVERY_HOUR)
  async handleScheduledPosts() {
    this.logger.log('Checking for scheduled posts...');
    
    try {
      const pendingContent = await this.contentService.getPendingScheduledContent();
      
      for (const content of pendingContent) {
        try {
          await this.postToInstagram(content.id, content.caption, content.mediaUrl);
          this.logger.log(`Successfully posted content ${content.id} to Instagram`);
        } catch (error) {
          this.logger.error(`Failed to post content ${content.id}:`, error.message);
          await this.contentService.markAsFailed(content.id, error.message);
        }
      }
    } catch (error) {
      this.logger.error('Error processing scheduled posts:', error);
    }
  }

  async postToInstagram(contentId: string, caption: string, mediaUrl: string): Promise<string> {
    if (!this.instagramAccessToken) {
      throw new Error('Instagram access token not configured. Please set up Instagram API credentials.');
    }

    try {
      // Step 1: Upload media to Instagram
      const mediaId = await this.uploadMedia(mediaUrl, caption);

      // Step 2: Publish the media
      const postId = await this.publishMedia(mediaId);

      // Mark content as posted
      await this.contentService.markAsPosted(contentId, postId);

      return postId;
    } catch (error) {
      this.logger.error('Instagram posting error:', error);
      throw error;
    }
  }

  private async uploadMedia(mediaUrl: string, caption: string): Promise<string> {
    // Get Instagram Business Account ID (you'll need to configure this)
    const igUserId = await this.getInstagramUserId();

    // Determine if it's a local file or URL
    let imageUrl = mediaUrl;
    if (mediaUrl.startsWith('/uploads/')) {
      // For local files, you'd need to make them publicly accessible
      // In production, use a CDN or cloud storage
      imageUrl = `${this.configService.get('APP_URL')}${mediaUrl}`;
    }

    const response = await axios.post(
      `https://graph.facebook.com/v18.0/${igUserId}/media`,
      {
        image_url: imageUrl,
        caption: caption,
        access_token: this.instagramAccessToken,
      },
    );

    return response.data.id;
  }

  private async publishMedia(mediaId: string): Promise<string> {
    const igUserId = await this.getInstagramUserId();

    const response = await axios.post(
      `https://graph.facebook.com/v18.0/${igUserId}/media_publish`,
      {
        creation_id: mediaId,
        access_token: this.instagramAccessToken,
      },
    );

    return response.data.id;
  }

  private async getInstagramUserId(): Promise<string> {
    // This should be cached or stored in configuration
    // For now, we'll make an API call
    try {
      const response = await axios.get(
        `https://graph.facebook.com/v18.0/me/accounts`,
        {
          params: {
            access_token: this.instagramAccessToken,
          },
        },
      );

      // Get the first page's Instagram Business Account
      const pageId = response.data.data[0]?.id;
      if (!pageId) {
        throw new Error('No Facebook page found');
      }

      const igResponse = await axios.get(
        `https://graph.facebook.com/v18.0/${pageId}`,
        {
          params: {
            fields: 'instagram_business_account',
            access_token: this.instagramAccessToken,
          },
        },
      );

      return igResponse.data.instagram_business_account.id;
    } catch (error) {
      this.logger.error('Error getting Instagram user ID:', error);
      throw new Error('Failed to get Instagram Business Account ID');
    }
  }

  async testConnection(): Promise<boolean> {
    if (!this.instagramAccessToken) {
      return false;
    }

    try {
      await this.getInstagramUserId();
      return true;
    } catch (error) {
      this.logger.error('Instagram connection test failed:', error);
      return false;
    }
  }

  // Manual post method for immediate posting
  async manualPost(contentId: string): Promise<string> {
    const content = await this.contentService.findOne(contentId);
    return this.postToInstagram(contentId, content.caption, content.mediaUrl);
  }
}
