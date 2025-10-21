import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Influencer, StrategyPlan, GeneratedContent, ContentType } from '../types';
import { influencersApi, strategyApi, contentApi, instagramApi } from '../services/api';
import { ArrowLeft, Sparkles, Calendar, Send, Loader, CheckCircle, XCircle } from 'lucide-react';

export const InfluencerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [influencer, setInfluencer] = useState<Influencer | null>(null);
  const [strategies, setStrategies] = useState<StrategyPlan[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<StrategyPlan | null>(null);
  const [contents, setContents] = useState<GeneratedContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [posting, setPosting] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadInfluencerData();
    }
  }, [id]);

  const loadInfluencerData = async () => {
    try {
      setLoading(true);
      const [influencerRes, strategiesRes] = await Promise.all([
        influencersApi.getById(id!),
        strategyApi.getByInfluencer(id!),
      ]);
      
      setInfluencer(influencerRes.data);
      setStrategies(strategiesRes.data);
      
      if (strategiesRes.data.length > 0) {
        const latestStrategy = strategiesRes.data[0];
        setSelectedStrategy(latestStrategy);
        loadContents(latestStrategy.id);
      }
    } catch (err) {
      console.error('Error loading influencer data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadContents = async (strategyId: string) => {
    try {
      const response = await contentApi.getByStrategy(strategyId);
      setContents(response.data);
    } catch (err) {
      console.error('Error loading contents:', err);
    }
  };

  const handleGenerateStrategy = async () => {
    if (!influencer) return;
    
    try {
      setGenerating(true);
      const response = await strategyApi.generate({
        influencerId: influencer.id,
        goals: 'Increase engagement and grow follower base',
        targetAudience: 'Based on influencer activity and description',
      });
      
      setStrategies([response.data, ...strategies]);
      setSelectedStrategy(response.data);
      alert('Strategy generated successfully! Review and approve it to start generating content.');
    } catch (err) {
      console.error('Error generating strategy:', err);
      alert('Failed to generate strategy. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleApproveStrategy = async () => {
    if (!selectedStrategy) return;
    
    try {
      await strategyApi.approve(selectedStrategy.id);
      setSelectedStrategy({ ...selectedStrategy, isApproved: true });
      alert('Strategy approved! You can now generate content.');
    } catch (err) {
      console.error('Error approving strategy:', err);
      alert('Failed to approve strategy. Please try again.');
    }
  };

  const handleGenerateContent = async () => {
    if (!selectedStrategy) return;
    
    try {
      setGenerating(true);
      const response = await contentApi.generate({
        strategyPlanId: selectedStrategy.id,
        contentType: ContentType.IMAGE,
      });
      
      setContents([response.data, ...contents]);
      alert('Content generated successfully!');
    } catch (err) {
      console.error('Error generating content:', err);
      alert('Failed to generate content. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePostToInstagram = async (contentId: string) => {
    try {
      setPosting(contentId);
      await instagramApi.post(contentId);
      
      // Update content status
      const updatedContents = contents.map(c => 
        c.id === contentId ? { ...c, status: 'posted' as any } : c
      );
      setContents(updatedContents);
      
      alert('Content posted to Instagram successfully!');
    } catch (err) {
      console.error('Error posting to Instagram:', err);
      alert('Failed to post to Instagram. Make sure Instagram credentials are configured.');
    } finally {
      setPosting(null);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Loader size={48} style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!influencer) {
    return <div>Influencer not found</div>;
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f7fa' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e0e0e0', padding: '20px 40px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#666',
              fontSize: '14px',
              marginBottom: '16px',
            }}
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          
          <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: '700' }}>
            {influencer.name}
          </h1>
          <p style={{ margin: 0, color: '#666' }}>{influencer.activity}</p>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Strategy Section */}
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>Strategy Plan</h2>
              <button
                onClick={handleGenerateStrategy}
                disabled={generating}
                style={{
                  padding: '10px 20px',
                  backgroundColor: generating ? '#ccc' : '#9C27B0',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: generating ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: '500',
                }}
              >
                <Sparkles size={16} />
                {generating ? 'Generating...' : 'Generate Strategy'}
              </button>
            </div>

            {selectedStrategy ? (
              <div>
                <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#f5f5f5', borderRadius: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <strong>Status:</strong>
                    <span style={{ 
                      padding: '4px 12px', 
                      borderRadius: '12px', 
                      fontSize: '12px',
                      backgroundColor: selectedStrategy.isApproved ? '#4CAF50' : '#FF9800',
                      color: 'white'
                    }}>
                      {selectedStrategy.isApproved ? 'Approved' : 'Pending Approval'}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>Posting Frequency:</strong>
                  <p style={{ margin: 0, color: '#666' }}>{selectedStrategy.postingFrequency}</p>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>Content Types:</strong>
                  <p style={{ margin: 0, color: '#666' }}>
                    {Array.isArray(selectedStrategy.contentTypes) 
                      ? selectedStrategy.contentTypes.join(', ') 
                      : selectedStrategy.contentTypes}
                  </p>
                </div>

                <div style={{ marginBottom: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>Target Audience:</strong>
                  <p style={{ margin: 0, color: '#666' }}>{selectedStrategy.targetAudience}</p>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <strong style={{ display: 'block', marginBottom: '4px' }}>Goals:</strong>
                  <p style={{ margin: 0, color: '#666' }}>{selectedStrategy.goals}</p>
                </div>

                {!selectedStrategy.isApproved && (
                  <button
                    onClick={handleApproveStrategy}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                    }}
                  >
                    Approve Strategy
                  </button>
                )}

                {selectedStrategy.isApproved && (
                  <button
                    onClick={handleGenerateContent}
                    disabled={generating}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: generating ? '#ccc' : '#2196F3',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: generating ? 'not-allowed' : 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    <Sparkles size={16} />
                    {generating ? 'Generating...' : 'Generate Content'}
                  </button>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                <p>No strategy plan yet. Generate one to get started!</p>
              </div>
            )}
          </div>

          {/* Content Section */}
          <div style={{ backgroundColor: 'white', borderRadius: '12px', padding: '24px' }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', fontWeight: '600' }}>Generated Content</h2>
            
            {contents.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {contents.map((content) => (
                  <div
                    key={content.id}
                    style={{
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      padding: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                      <div>
                        <span style={{ 
                          fontSize: '12px', 
                          padding: '4px 8px', 
                          backgroundColor: '#f5f5f5', 
                          borderRadius: '4px',
                          marginRight: '8px'
                        }}>
                          {content.contentType}
                        </span>
                        <span style={{ 
                          fontSize: '12px', 
                          padding: '4px 8px', 
                          backgroundColor: content.status === 'posted' ? '#4CAF50' : '#FF9800',
                          color: 'white',
                          borderRadius: '4px'
                        }}>
                          {content.status}
                        </span>
                      </div>
                      {content.status === 'pending' && (
                        <button
                          onClick={() => handlePostToInstagram(content.id)}
                          disabled={posting === content.id}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: posting === content.id ? '#ccc' : '#E4405F',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: posting === content.id ? 'not-allowed' : 'pointer',
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Send size={14} />
                          {posting === content.id ? 'Posting...' : 'Post to Instagram'}
                        </button>
                      )}
                    </div>
                    
                    {content.mediaUrl && (
                      <div style={{ marginBottom: '12px', borderRadius: '8px', overflow: 'hidden' }}>
                        <img 
                          src={`http://localhost:3001${content.mediaUrl}`}
                          alt="Generated content"
                          style={{ 
                            width: '100%', 
                            height: 'auto',
                            display: 'block',
                            maxHeight: '400px',
                            objectFit: 'cover'
                          }}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    
                    <p style={{ margin: 0, color: '#333', fontSize: '14px', lineHeight: '1.5' }}>
                      {content.caption}
                    </p>
                    
                    {content.scheduledDate && (
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#666', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} />
                        Scheduled: {new Date(content.scheduledDate).toLocaleString()}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                <p>No content generated yet. Approve a strategy and generate content!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
