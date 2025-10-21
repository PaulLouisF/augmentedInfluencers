# 🎨 Image Generation Feature Guide

## Overview

The Social Media Manager now includes **automatic image generation** for all content posts. When you generate content, the system creates both:
1. **AI-generated caption** (text)
2. **Professional image** with the influencer's activity/niche

## How It Works

### Backend Implementation
- **Service**: `content.service.ts`
- **Method**: `generateMedia()`
- **Image Source**: Professional placeholder service (placehold.co)
- **Storage**: Images saved to `/uploads` directory
- **Format**: PNG/JPG, 1080x1080px (Instagram square format)

### Frontend Display
- **Component**: `InfluencerDetail.tsx`
- **Display**: Images shown above captions
- **Responsive**: Auto-scales to fit container
- **Error Handling**: Gracefully hides if image fails to load

## Testing the Feature

### Step 1: Refresh Your Browser
```
Press F5 or Cmd+R to reload the page
```

### Step 2: Create or Select an Influencer
1. Go to http://localhost:5173
2. Click "Add Influencer" or select an existing one
3. Fill in the details (Name, Activity, Description)

### Step 3: Generate Strategy
1. Click on the influencer card
2. Click "Generate Strategy"
3. Wait for AI to create the strategy
4. Click "Approve Strategy"

### Step 4: Generate Content with Image
1. Click "Generate Content"
2. Wait 5-10 seconds
3. You should see:
   - ✅ A colorful image with the influencer's activity text
   - ✅ The AI-generated caption below the image

## Image Specifications

- **Size**: 1080x1080 pixels (Instagram square)
- **Format**: PNG
- **Style**: Professional, modern design
- **Colors**: Purple gradient (#667eea)
- **Text**: Influencer's activity/niche
- **Font**: Roboto (clean, professional)

## Troubleshooting

### No Image Appears

**Check 1: Backend Logs**
Look at the backend terminal for:
```
Generating image for: [Activity Name]
Image saved successfully: ./uploads/content_[timestamp].jpg
```

**Check 2: Uploads Directory**
```bash
ls -la social-media-manager/backend/uploads/
```
You should see `.jpg` files with timestamps.

**Check 3: Browser Console**
1. Press F12 to open Developer Tools
2. Go to Console tab
3. Look for any errors related to image loading

**Check 4: Network Tab**
1. Press F12 → Network tab
2. Generate content
3. Look for requests to `/uploads/content_*.jpg`
4. Check if they return 200 OK or 404 Not Found

### Image Shows Broken Icon

**Solution 1: Check Image URL**
The image URL should be:
```
http://localhost:3001/uploads/content_[timestamp].jpg
```

**Solution 2: Verify Static File Serving**
The backend should serve files from `/uploads` directory.
Check `app.module.ts` for ServeStaticModule configuration.

**Solution 3: Clear Database and Regenerate**
```bash
cd social-media-manager/backend
rm database.sqlite
# Backend will auto-restart and create new database
```

### Backend Errors

**Error: "ENOENT: no such file or directory"**
```bash
cd social-media-manager/backend
mkdir -p uploads
chmod 755 uploads
```

**Error: "Image generation error"**
- Check internet connection (needs to download from placehold.co)
- Backend will automatically try fallback service (via.placeholder.com)

## API Endpoints

### Generate Content (with Image)
```bash
POST http://localhost:3001/content/generate
Content-Type: application/json

{
  "strategyPlanId": "uuid-here",
  "contentType": "image"
}
```

### Get Content (includes mediaUrl)
```bash
GET http://localhost:3001/content/strategy/:strategyPlanId
```

Response includes:
```json
{
  "id": "uuid",
  "caption": "AI-generated caption...",
  "mediaUrl": "/uploads/content_1234567890.jpg",
  "contentType": "image",
  "status": "pending"
}
```

## Future Enhancements

### Planned Features
- [ ] AI-generated images using DALL-E or Stable Diffusion
- [ ] Custom image templates per influencer
- [ ] Multiple image sizes (story, post, reel)
- [ ] Image editing capabilities
- [ ] Brand color customization
- [ ] Logo overlay option

### Integration Options
- **DALL-E 3**: OpenAI's image generation API
- **Stable Diffusion**: Open-source AI image generation
- **Midjourney**: High-quality AI art (via API)
- **Canva API**: Template-based design automation

## Code Reference

### Backend: Image Generation
```typescript
// social-media-manager/backend/src/content/content.service.ts
private async generateMedia(strategy: StrategyPlan, caption: string, contentType: ContentType): Promise<string> {
  const filename = `content_${Date.now()}.jpg`;
  const filepath = path.join(this.uploadDir, filename);
  
  const activity = encodeURIComponent(strategy.influencer.activity.substring(0, 30));
  const placeholderUrl = `https://placehold.co/1080x1080/667eea/ffffff/png?text=${activity}&font=roboto`;
  
  const imageResponse = await axios.get(placeholderUrl, { responseType: 'arraybuffer' });
  fs.writeFileSync(filepath, imageResponse.data);
  
  return `/uploads/${filename}`;
}
```

### Frontend: Image Display
```typescript
// social-media-manager/frontend/src/pages/InfluencerDetail.tsx
{content.mediaUrl && (
  <div style={{ marginBottom: '12px', borderRadius: '8px', overflow: 'hidden' }}>
    <img 
      src={`http://localhost:3001${content.mediaUrl}`}
      alt="Generated content"
      style={{ width: '100%', height: 'auto', maxHeight: '400px', objectFit: 'cover' }}
    />
  </div>
)}
```

## Support

If images still don't appear after following this guide:
1. Check all terminal outputs for errors
2. Verify both servers are running (backend on 3001, frontend on 5173)
3. Clear browser cache and reload
4. Delete database and regenerate content
5. Check file permissions on `/uploads` directory

---

**Status**: ✅ Feature Implemented and Ready to Use
**Last Updated**: October 21, 2025
