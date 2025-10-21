import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Influencer, CreateInfluencerDto } from '../types';
import { influencersApi } from '../services/api';
import { CreateInfluencerForm } from '../components/CreateInfluencerForm';
import { Plus, Loader, Instagram, Youtube, Twitter, Facebook } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInfluencers();
  }, []);

  const loadInfluencers = async () => {
    try {
      setLoading(true);
      const response = await influencersApi.getAll();
      setInfluencers(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load influencers. Please make sure the backend is running.');
      console.error('Error loading influencers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInfluencer = async (data: CreateInfluencerDto) => {
    try {
      await influencersApi.create(data);
      setShowCreateForm(false);
      loadInfluencers();
    } catch (err) {
      console.error('Error creating influencer:', err);
      alert('Failed to create influencer. Please try again.');
    }
  };

  const handleInfluencerClick = (influencer: Influencer) => {
    navigate(`/influencer/${influencer.id}`);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f7fa' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: 'white',
          borderBottom: '1px solid #e0e0e0',
          padding: '20px 40px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '28px', fontWeight: '700', color: '#333' }}>
              Social Media Manager
            </h1>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              Manage your influencers and automate content posting
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1976D2')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2196F3')}
          >
            <Plus size={20} />
            Add Influencer
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <Loader size={48} style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : error ? (
          <div
            style={{
              backgroundColor: '#ffebee',
              color: '#c62828',
              padding: '20px',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        ) : influencers.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              backgroundColor: 'white',
              borderRadius: '12px',
              border: '2px dashed #ddd',
            }}
          >
            <h2 style={{ color: '#666', marginBottom: '12px' }}>No Influencers Yet</h2>
            <p style={{ color: '#999', marginBottom: '24px' }}>
              Get started by adding your first influencer
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              style={{
                padding: '12px 32px',
                backgroundColor: '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: '600',
              }}
            >
              Add Your First Influencer
            </button>
          </div>
        ) : (
          <>
            <h2 style={{ marginBottom: '24px', fontSize: '20px', fontWeight: '600', color: '#333' }}>
              Your Influencers ({influencers.length})
            </h2>
            <div style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #e0e0e0' }}>
                    <th style={{ padding: '16px 24px', textAlign: 'left', fontWeight: '600', color: '#555', fontSize: '14px' }}>
                      Name
                    </th>
                    <th style={{ padding: '16px 24px', textAlign: 'left', fontWeight: '600', color: '#555', fontSize: '14px' }}>
                      Activity
                    </th>
                    <th style={{ padding: '16px 24px', textAlign: 'left', fontWeight: '600', color: '#555', fontSize: '14px' }}>
                      Social Media
                    </th>
                    <th style={{ padding: '16px 24px', textAlign: 'center', fontWeight: '600', color: '#555', fontSize: '14px' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {influencers.map((influencer, index) => (
                    <tr
                      key={influencer.id}
                      style={{
                        borderBottom: index < influencers.length - 1 ? '1px solid #f0f0f0' : 'none',
                        transition: 'background-color 0.2s',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                      onClick={() => handleInfluencerClick(influencer)}
                    >
                      <td style={{ padding: '20px 24px' }}>
                        <div style={{ fontWeight: '600', color: '#333', fontSize: '15px' }}>
                          {influencer.name}
                        </div>
                      </td>
                      <td style={{ padding: '20px 24px' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '6px 12px',
                            backgroundColor: '#e3f2fd',
                            color: '#1976d2',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '500',
                          }}
                        >
                          {influencer.activity}
                        </span>
                      </td>
                      <td style={{ padding: '20px 24px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          {influencer.socialMediaAccounts.map((account) => {
                            const getPlatformIcon = (platform: string) => {
                              const lowerPlatform = platform.toLowerCase();
                              if (lowerPlatform.includes('instagram')) {
                                return <Instagram size={20} style={{ color: '#E4405F' }} />;
                              } else if (lowerPlatform.includes('youtube')) {
                                return <Youtube size={20} style={{ color: '#FF0000' }} />;
                              } else if (lowerPlatform.includes('twitter') || lowerPlatform.includes('x')) {
                                return <Twitter size={20} style={{ color: '#1DA1F2' }} />;
                              } else if (lowerPlatform.includes('facebook')) {
                                return <Facebook size={20} style={{ color: '#1877F2' }} />;
                              } else if (lowerPlatform.includes('tiktok')) {
                                return (
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ color: '#000000' }}>
                                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                                  </svg>
                                );
                              }
                              return <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#ccc' }} />;
                            };

                            return (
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
                                  backgroundColor: '#f5f5f5',
                                  transition: 'all 0.2s',
                                  textDecoration: 'none',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#e0e0e0';
                                  e.currentTarget.style.transform = 'scale(1.1)';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#f5f5f5';
                                  e.currentTarget.style.transform = 'scale(1)';
                                }}
                                title={account.platform}
                              >
                                {getPlatformIcon(account.platform)}
                              </a>
                            );
                          })}
                        </div>
                      </td>
                      <td style={{ padding: '20px 24px', textAlign: 'center' }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInfluencerClick(influencer);
                          }}
                          style={{
                            padding: '8px 20px',
                            backgroundColor: '#2196F3',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: '600',
                            transition: 'background-color 0.2s',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1976D2')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2196F3')}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Create Form Modal */}
      {showCreateForm && (
        <CreateInfluencerForm
          onSubmit={handleCreateInfluencer}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
