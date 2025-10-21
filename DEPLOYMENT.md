# 🚀 Deployment Guide

## Production Deployment Options

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, etc.)

#### Backend Deployment

1. **Prepare the server**
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2
```

2. **Deploy backend**
```bash
# Clone or upload your code
cd /path/to/backend

# Install dependencies
npm install --production

# Build the application
npm run build

# Start with PM2
pm2 start dist/main.js --name social-media-backend

# Save PM2 configuration
pm2 save
pm2 startup
```

3. **Configure Nginx as reverse proxy**
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Frontend Deployment

1. **Build the frontend**
```bash
cd /path/to/frontend
npm run build
```

2. **Deploy to Nginx**
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/social-media-manager;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

3. **Copy build files**
```bash
sudo cp -r dist/* /var/www/social-media-manager/
```

---

### Option 2: Docker Deployment

#### Create Dockerfile for Backend

```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["node", "dist/main.js"]
```

#### Create Dockerfile for Frontend

```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
```

#### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_PATH=/data/database.sqlite
      - BLACKBOX_API_KEY=${BLACKBOX_API_KEY}
      - INSTAGRAM_APP_ID=${INSTAGRAM_APP_ID}
      - INSTAGRAM_APP_SECRET=${INSTAGRAM_APP_SECRET}
      - INSTAGRAM_ACCESS_TOKEN=${INSTAGRAM_ACCESS_TOKEN}
    volumes:
      - ./data:/data
      - ./uploads:/app/uploads
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped
```

#### Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

### Option 3: Platform as a Service (Heroku, Railway, Render)

#### Heroku Deployment

1. **Backend (Heroku)**
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create your-app-backend

# Set environment variables
heroku config:set BLACKBOX_API_KEY=your_key
heroku config:set INSTAGRAM_APP_ID=your_id
heroku config:set INSTAGRAM_APP_SECRET=your_secret
heroku config:set INSTAGRAM_ACCESS_TOKEN=your_token

# Add Procfile
echo "web: npm run start:prod" > Procfile

# Deploy
git push heroku main
```

2. **Frontend (Vercel/Netlify)**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel --prod
```

---

### Option 4: Serverless (AWS Lambda, Vercel Functions)

#### Backend on AWS Lambda

1. **Install Serverless Framework**
```bash
npm install -g serverless
```

2. **Create serverless.yml**
```yaml
service: social-media-backend

provider:
  name: aws
  runtime: nodejs18.x
  region: us-east-1

functions:
  api:
    handler: dist/lambda.handler
    events:
      - http:
          path: /{proxy+}
          method: ANY
```

3. **Create Lambda handler**
```typescript
// src/lambda.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import * as express from 'express';
import * as awsServerlessExpress from 'aws-serverless-express';

let cachedServer;

async function bootstrap() {
  if (!cachedServer) {
    const expressApp = express();
    const nestApp = await NestFactory.create(
      AppModule,
      new ExpressAdapter(expressApp),
    );
    await nestApp.init();
    cachedServer = awsServerlessExpress.createServer(expressApp);
  }
  return cachedServer;
}

export const handler = async (event, context) => {
  const server = await bootstrap();
  return awsServerlessExpress.proxy(server, event, context, 'PROMISE').promise;
};
```

---

## Environment Variables for Production

### Backend (.env.production)
```env
NODE_ENV=production
PORT=3001
DATABASE_PATH=/data/database.sqlite

# Blackbox API
BLACKBOX_API_KEY=your_production_key
BLACKBOX_API_URL=https://api.blackbox.ai/v1

# Instagram API
INSTAGRAM_APP_ID=your_app_id
INSTAGRAM_APP_SECRET=your_app_secret
INSTAGRAM_ACCESS_TOKEN=your_access_token

# File Upload
UPLOAD_DIR=/app/uploads
MAX_FILE_SIZE=10485760

# Security
CORS_ORIGIN=https://yourdomain.com
```

### Frontend (.env.production)
```env
VITE_API_URL=https://api.yourdomain.com
```

---

## Database Migration

### From SQLite to PostgreSQL

1. **Install PostgreSQL driver**
```bash
npm install pg
```

2. **Update database.config.ts**
```typescript
export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [__dirname + '/entities/*.entity{.ts,.js}'],
  synchronize: process.env.NODE_ENV !== 'production',
  ssl: process.env.NODE_ENV === 'production',
};
```

3. **Export SQLite data**
```bash
sqlite3 database.sqlite .dump > backup.sql
```

4. **Import to PostgreSQL**
```bash
psql -U username -d database_name -f backup.sql
```

---

## SSL/HTTPS Setup

### Using Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## Monitoring & Logging

### PM2 Monitoring
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Restart on crash
pm2 start app.js --watch --max-memory-restart 300M
```

### Application Logging
```typescript
// Add Winston logger
import * as winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

---

## Performance Optimization

### Backend
1. **Enable compression**
```typescript
import * as compression from 'compression';
app.use(compression());
```

2. **Add caching**
```typescript
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    CacheModule.register({
      ttl: 300, // 5 minutes
      max: 100,
    }),
  ],
})
```

3. **Database indexing**
```typescript
@Index(['name'])
@Index(['activity'])
@Entity('influencers')
export class Influencer { ... }
```

### Frontend
1. **Code splitting**
```typescript
const Dashboard = lazy(() => import('./pages/Dashboard'));
const InfluencerDetail = lazy(() => import('./pages/InfluencerDetail'));
```

2. **Image optimization**
```bash
npm install vite-plugin-imagemin
```

3. **Bundle analysis**
```bash
npm run build -- --analyze
```

---

## Security Checklist

- [ ] Environment variables secured
- [ ] HTTPS enabled
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] CSRF tokens
- [ ] Helmet.js for security headers
- [ ] Regular dependency updates
- [ ] API key rotation
- [ ] Database backups
- [ ] Error messages don't leak info
- [ ] File upload restrictions

---

## Backup Strategy

### Automated Backups
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"

# Backup database
cp database.sqlite "$BACKUP_DIR/database_$DATE.sqlite"

# Backup uploads
tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" uploads/

# Keep only last 7 days
find $BACKUP_DIR -name "*.sqlite" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

### Cron job
```bash
# Run daily at 2 AM
0 2 * * * /path/to/backup.sh
```

---

## Scaling Considerations

### Horizontal Scaling
1. Use PostgreSQL instead of SQLite
2. Implement Redis for session storage
3. Use S3 for file uploads
4. Load balancer (Nginx, AWS ALB)
5. Multiple backend instances

### Vertical Scaling
1. Increase server resources
2. Optimize database queries
3. Add database indexes
4. Implement caching
5. Use CDN for static assets

---

## Troubleshooting Production Issues

### Backend not starting
```bash
# Check logs
pm2 logs

# Check port availability
sudo lsof -i :3001

# Check environment variables
pm2 env 0
```

### Database connection issues
```bash
# Check database file permissions
ls -la database.sqlite

# Test database connection
sqlite3 database.sqlite "SELECT 1;"
```

### High memory usage
```bash
# Monitor memory
pm2 monit

# Restart with memory limit
pm2 restart app --max-memory-restart 500M
```

---

## Cost Estimation

### Small Scale (1-10 influencers)
- **VPS**: $5-10/month (DigitalOcean, Linode)
- **Domain**: $10-15/year
- **SSL**: Free (Let's Encrypt)
- **Total**: ~$10/month

### Medium Scale (10-100 influencers)
- **VPS**: $20-40/month
- **Database**: $15/month (managed PostgreSQL)
- **CDN**: $5-10/month
- **Total**: ~$50/month

### Large Scale (100+ influencers)
- **Kubernetes Cluster**: $100-200/month
- **Database**: $50-100/month
- **CDN**: $20-50/month
- **Monitoring**: $20/month
- **Total**: ~$200-400/month

---

## Post-Deployment Checklist

- [ ] Both servers running
- [ ] SSL certificate installed
- [ ] Domain DNS configured
- [ ] Environment variables set
- [ ] Database backed up
- [ ] Monitoring enabled
- [ ] Logs configured
- [ ] Error tracking setup
- [ ] Performance tested
- [ ] Security audit completed
- [ ] Documentation updated
- [ ] Team trained
- [ ] Rollback plan ready

---

**Your application is ready for production! 🚀**
