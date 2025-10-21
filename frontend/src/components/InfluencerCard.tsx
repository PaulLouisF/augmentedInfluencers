import React from 'react';
import { Influencer, SocialPlatform } from '../types';
import { Instagram, Facebook, Twitter, Youtube } from 'lucide-react';

interface InfluencerCardProps {
  influencer: Influencer;
  onClick: () => void;
}

const platformIcons: Record<SocialPlatform, React.ReactNode> = {
  [SocialPlatform.INSTAGRAM]: <Instagram size={20} />,
  [SocialPlatform.FACEBOOK]: <Facebook size={20} />,
  [SocialPlatform.TWITTER]: <Twitter size={20} />,
  [SocialPlatform.YOUTUBE]: <Youtube size={20} />,
  [SocialPlatform.TIKTOK]: <span style={{ fontSize: '20px' }}>🎵</span>,
};

const platformColors: Record<SocialPlatform, string> = {
  [SocialPlatform.INSTAGRAM]: '#E4405F',
  [SocialPlatform.FACEBOOK]: '#1877F2',
  [SocialPlatform.TWITTER]: '#1DA1F2',
  [SocialPlatform.YOUTUBE]: '#FF0000',
  [SocialPlatform.TIKTOK]: '#000000',
};

export const InfluencerCard: React.FC<InfluencerCardProps> = ({ influencer, onClick }) => {
  return (
    <div
      onClick={onClick}
      style={{
        border: '1px solid #e0e0e0',
        borderRadius: '12px',
        padding: '20px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        backgroundColor: 'white',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
        <div>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '600', color: '#333' }}>
            {influencer.name}
          </h3>
          <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>{influencer.activity}</p>
        </div>
        <div
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: influencer.isActive ? '#4CAF50' : '#999',
          }}
          title={influencer.isActive ? 'Active' : 'Inactive'}
        />
      </div>

      <p
        style={{
          margin: '12px 0',
          color: '#555',
          fontSize: '14px',
          lineHeight: '1.5',
          maxHeight: '60px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {influencer.description}
      </p>

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap' }}>
        {influencer.socialMediaAccounts.map((account) => (
          <a
            key={account.id}
            href={account.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: platformColors[account.platform],
              color: 'white',
              textDecoration: 'none',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.8')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            title={account.platform}
          >
            {platformIcons[account.platform]}
          </a>
        ))}
      </div>
    </div>
  );
};
