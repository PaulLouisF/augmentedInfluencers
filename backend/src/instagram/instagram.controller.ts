import { Controller, Post, Param, Get } from '@nestjs/common';
import { InstagramService } from './instagram.service';

@Controller('instagram')
export class InstagramController {
  constructor(private readonly instagramService: InstagramService) {}

  @Get('test-connection')
  async testConnection() {
    const isConnected = await this.instagramService.testConnection();
    return {
      connected: isConnected,
      message: isConnected 
        ? 'Instagram API connection successful' 
        : 'Instagram API connection failed. Please check your credentials.',
    };
  }

  @Post('post/:contentId')
  async manualPost(@Param('contentId') contentId: string) {
    const postId = await this.instagramService.manualPost(contentId);
    return {
      success: true,
      postId,
      message: 'Content posted to Instagram successfully',
    };
  }
}
