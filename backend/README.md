# Social Media Manager - Backend

NestJS backend for the Social Media Management application.

## Features

- **Influencer Management**: CRUD operations for influencers and their social media accounts
- **AI Strategy Generation**: Uses Blackbox API to generate content strategies
- **Content Generation**: Automatic content creation with captions
- **Instagram Integration**: Auto-posting to Instagram
- **Scheduling**: Cron jobs for scheduled posts

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
BLACKBOX_API_KEY=your_key_here
INSTAGRAM_APP_ID=your_app_id
INSTAGRAM_APP_SECRET=your_secret
INSTAGRAM_ACCESS_TOKEN=your_token
```

3. Run the development server:
```bash
npm run dev
```

The server will start on `http://localhost:3001`

## API Endpoints

### Influencers
- `POST /influencers` - Create influencer
- `GET /influencers` - Get all influencers
- `GET /influencers/:id` - Get influencer by ID
- `PATCH /influencers/:id` - Update influencer
- `DELETE /influencers/:id` - Delete influencer

### Strategy
- `POST /strategy/generate` - Generate strategy plan
- `GET /strategy/influencer/:influencerId` - Get strategies for influencer
- `GET /strategy/:id` - Get strategy by ID
- `PATCH /strategy/:id` - Update strategy
- `POST /strategy/:id/approve` - Approve strategy
- `DELETE /strategy/:id` - Delete strategy

### Content
- `POST /content/generate` - Generate content
- `GET /content/strategy/:strategyPlanId` - Get content for strategy
- `GET /content/:id` - Get content by ID
- `POST /content/schedule` - Schedule content
- `PATCH /content/:id` - Update content
- `DELETE /content/:id` - Delete content

### Instagram
- `GET /instagram/test-connection` - Test Instagram API connection
- `POST /instagram/post/:contentId` - Manually post content to Instagram

## Database

Uses SQLite for simplicity. Database file: `database.sqlite`

## File Storage

Uploaded media files are stored in the `uploads/` directory.
