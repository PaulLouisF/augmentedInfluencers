# Social Media Manager - Blackbox AI Hackathon

A full-stack social media management application that uses AI to generate content strategies and automatically post to Instagram.

## 🎯 Features

- **Influencer Management**: Create and manage multiple influencer profiles with their social media accounts
- **AI-Powered Strategy Generation**: Uses Blackbox API to generate customized content strategies
- **Automatic Content Generation**: AI-generated captions and content recommendations
- **Instagram Auto-Posting**: Scheduled automatic posting to Instagram (with manual override)
- **Multi-Platform Support**: Track influencers across Instagram, TikTok, Facebook, Twitter, and YouTube
- **Visual Dashboard**: Clean, modern interface to manage all influencers in one place

## 🏗️ Architecture

### Backend (NestJS)
- **Database**: SQLite for simplicity
- **API Integration**: Blackbox AI for content generation
- **Instagram API**: For automated posting
- **Scheduling**: Cron jobs for automated content posting
- **File Storage**: Local storage for media files

### Frontend (React + TypeScript)
- **UI Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router
- **Icons**: Lucide React
- **Styling**: Inline styles (easily customizable)

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Blackbox API key
- Instagram Developer credentials (for auto-posting)

## 🚀 Getting Started

### 1. Clone and Setup

```bash
cd social-media-manager
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies (already done)
npm install

# Configure environment variables
# Edit .env file with your credentials:
# - BLACKBOX_API_KEY (already set)
# - INSTAGRAM_APP_ID (add when ready)
# - INSTAGRAM_APP_SECRET (add when ready)
# - INSTAGRAM_ACCESS_TOKEN (add when ready)

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies (already done)
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📱 Usage Guide

### 1. Create an Influencer
- Click "Add Influencer" on the dashboard
- Fill in:
  - Name
  - Activity (e.g., Fashion, Fitness, Gaming)
  - Description (detailed info about their content and audience)
  - Social media accounts (platform + profile URL)

### 2. Generate Strategy
- Click on an influencer card
- Click "Generate Strategy"
- The AI will analyze the influencer's profile and create a content strategy including:
  - Posting frequency
  - Content types
  - Target audience
  - Goals

### 3. Review and Approve Strategy
- Review the generated strategy
- Edit if needed (future feature)
- Click "Approve Strategy"

### 4. Generate Content
- Once strategy is approved, click "Generate Content"
- AI will create:
  - Engaging captions
  - Content recommendations
  - Optimal posting times

### 5. Post to Instagram
- Review generated content
- Click "Post to Instagram" to publish immediately
- Or let the scheduler handle it automatically

## 🔑 API Endpoints

### Influencers
- `POST /influencers` - Create influencer
- `GET /influencers` - Get all influencers
- `GET /influencers/:id` - Get influencer details
- `PATCH /influencers/:id` - Update influencer
- `DELETE /influencers/:id` - Delete influencer

### Strategy
- `POST /strategy/generate` - Generate AI strategy
- `GET /strategy/influencer/:id` - Get strategies
- `POST /strategy/:id/approve` - Approve strategy
- `PATCH /strategy/:id` - Update strategy

### Content
- `POST /content/generate` - Generate content
- `GET /content/strategy/:id` - Get content by strategy
- `POST /content/schedule` - Schedule content
- `PATCH /content/:id` - Update content

### Instagram
- `GET /instagram/test-connection` - Test Instagram API
- `POST /instagram/post/:contentId` - Post to Instagram

## 🎨 Customization

### Styling
The app uses inline styles for simplicity. To customize:
- Edit component styles in `frontend/src/components/`
- Modify global styles in `frontend/src/styles/index.css`

### Adding More Platforms
1. Add platform to `SocialPlatform` enum in `types/index.ts`
2. Add icon in `InfluencerCard.tsx`
3. Create new service module in backend (similar to Instagram)

## 🔒 Security Notes

- Never commit `.env` files
- Keep API keys secure
- Use environment variables for sensitive data
- Implement proper authentication for production

## 📊 Database Schema

### Influencers
- id, name, activity, description, isActive, timestamps

### SocialMediaAccounts
- id, influencerId, platform, profileUrl, accessToken, isActive

### StrategyPlans
- id, influencerId, postingFrequency, contentTypes, targetAudience, goals, isApproved, timestamps

### GeneratedContent
- id, strategyPlanId, contentType, caption, mediaUrl, scheduledDate, status, timestamp

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Verify all dependencies are installed
- Check `.env` file configuration

### Frontend won't start
- Check if port 5173 is available
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### API calls failing
- Ensure backend is running
- Check browser console for errors
- Verify API proxy configuration in `vite.config.ts`

### Instagram posting fails
- Verify Instagram credentials in `.env`
- Check Instagram API permissions
- Ensure access token is valid

## 🚀 Deployment

### Backend
```bash
cd backend
npm run build
npm run start:prod
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist folder with any static hosting service
```

## 📝 Future Enhancements

- [ ] Multi-user authentication
- [ ] Analytics dashboard
- [ ] A/B testing for content
- [ ] Support for more platforms (TikTok, YouTube, etc.)
- [ ] Image generation with AI
- [ ] Video editing capabilities
- [ ] Content calendar view
- [ ] Team collaboration features
- [ ] Performance metrics tracking

## 🏆 Hackathon Criteria

✅ **Functional end-to-end flow**: Prompt → AI Strategy → Content Generation → Instagram Post
✅ **Innovative features**: AI-powered strategy generation, automated posting, multi-platform management
✅ **Clear demo**: Simple, intuitive UI with step-by-step workflow
✅ **Visual polish**: Modern, clean design with smooth interactions
✅ **Real-world relevance**: Solves actual pain points for content managers and influencers

## 📄 License

MIT

## 👥 Author

Built for the Blackbox AI Hackathon
