import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Influencer } from '../database/entities/influencer.entity';
import { SocialMediaAccount, SocialPlatform } from '../database/entities/social-media-account.entity';
import { CreateInfluencerDto } from './dto/create-influencer.dto';
import { UpdateInfluencerDto } from './dto/update-influencer.dto';

@Injectable()
export class InfluencersService {
  constructor(
    @InjectRepository(Influencer)
    private influencerRepository: Repository<Influencer>,
    @InjectRepository(SocialMediaAccount)
    private socialMediaAccountRepository: Repository<SocialMediaAccount>,
  ) {}

  async create(createInfluencerDto: CreateInfluencerDto): Promise<Influencer> {
    const influencer = this.influencerRepository.create({
      name: createInfluencerDto.name,
      activity: createInfluencerDto.activity,
      description: createInfluencerDto.description,
    });

    const savedInfluencer = await this.influencerRepository.save(influencer);

    // Create social media accounts
    if (createInfluencerDto.socialMediaAccounts?.length > 0) {
      const accounts = createInfluencerDto.socialMediaAccounts.map(account =>
        this.socialMediaAccountRepository.create({
          platform: account.platform as SocialPlatform,
          profileUrl: account.profileUrl,
          accessToken: account.accessToken,
          influencerId: savedInfluencer.id,
        }),
      );
      await this.socialMediaAccountRepository.save(accounts);
    }

    return this.findOne(savedInfluencer.id);
  }

  async findAll(): Promise<Influencer[]> {
    return this.influencerRepository.find({
      relations: ['socialMediaAccounts', 'strategyPlans'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Influencer> {
    const influencer = await this.influencerRepository.findOne({
      where: { id },
      relations: ['socialMediaAccounts', 'strategyPlans'],
    });

    if (!influencer) {
      throw new NotFoundException(`Influencer with ID ${id} not found`);
    }

    return influencer;
  }

  async update(id: string, updateInfluencerDto: UpdateInfluencerDto): Promise<Influencer> {
    const influencer = await this.findOne(id);

    // Update basic fields
    Object.assign(influencer, updateInfluencerDto);
    await this.influencerRepository.save(influencer);

    // Update social media accounts if provided
    if (updateInfluencerDto.socialMediaAccounts) {
      // Remove old accounts
      await this.socialMediaAccountRepository.delete({ influencerId: id });

      // Add new accounts
      const accounts = updateInfluencerDto.socialMediaAccounts.map(account =>
        this.socialMediaAccountRepository.create({
          platform: account.platform as SocialPlatform,
          profileUrl: account.profileUrl,
          accessToken: account.accessToken,
          influencerId: id,
        }),
      );
      await this.socialMediaAccountRepository.save(accounts);
    }

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const influencer = await this.findOne(id);
    await this.influencerRepository.remove(influencer);
  }
}
