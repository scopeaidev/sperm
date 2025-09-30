# 🚀 Deployment Guide

This guide covers deploying your Sperm Race Game to production.

## Prerequisites

- A Supabase project (already set up)
- Your Solana token deployed on mainnet
- A domain name (optional but recommended)

## Option 1: Deploy to Vercel (Recommended)

Vercel is the easiest option with built-in cron job support.

### Step 1: Prepare Your Repository

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit"

# Push to GitHub
git remote add origin https://github.com/yourusername/sperm-race.git
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure environment variables:
   - `NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta`
   - `NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com`
   - `NEXT_PUBLIC_TOKEN_MINT_ADDRESS=your_token_mint`
   - `NEXT_PUBLIC_SUPABASE_URL=your_supabase_url`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key`
   - `SUPABASE_SERVICE_ROLE_KEY=your_service_key`
   - `RACE_INTERVAL_MINUTES=30`
   - `MIN_TOKEN_AMOUNT=1`
5. Click "Deploy"

### Step 3: Set Up Cron Jobs

Create `vercel.json` in your project root:

```json
{
  "crons": [
    {
      "path": "/api/race/schedule",
      "schedule": "*/30 * * * *"
    },
    {
      "path": "/api/race/start-scheduled",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

Commit and push:

```bash
git add vercel.json
git commit -m "Add cron jobs"
git push
```

Vercel will automatically redeploy with cron jobs enabled.

### Step 4: Initialize First Race

Visit `https://yourdomain.vercel.app/admin` and click "Schedule New Race"

## Option 2: Deploy to Netlify

### Step 1: Build Configuration

Create `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NEXT_PUBLIC_SOLANA_NETWORK = "mainnet-beta"
  NEXT_PUBLIC_SOLANA_RPC_URL = "https://api.mainnet-beta.solana.com"
```

### Step 2: Deploy

1. Go to [netlify.com](https://netlify.com)
2. Click "Add new site" > "Import an existing project"
3. Connect your GitHub repository
4. Add environment variables in Site settings > Environment variables
5. Deploy

### Step 3: Set Up Cron Jobs

Use an external service like [cron-job.org](https://cron-job.org):

1. Create account
2. Add two cron jobs:
   - URL: `https://yourdomain.netlify.app/api/race/schedule`
   - Schedule: Every 30 minutes
   
   - URL: `https://yourdomain.netlify.app/api/race/start-scheduled`
   - Schedule: Every 5 minutes

## Option 3: Self-Hosted (VPS/Docker)

### Step 1: Prepare Server

```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2
```

### Step 2: Deploy Application

```bash
# Clone repository
git clone https://github.com/yourusername/sperm-race.git
cd sperm-race

# Install dependencies
npm install

# Create .env.local with production values
nano .env.local

# Build application
npm run build

# Start with PM2
pm2 start npm --name "sperm-race" -- start
pm2 save
pm2 startup
```

### Step 3: Set Up Nginx

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Step 4: Set Up Cron Jobs

```bash
crontab -e
```

Add:

```cron
*/30 * * * * curl -X POST http://localhost:3000/api/race/schedule
*/5 * * * * curl -X POST http://localhost:3000/api/race/start-scheduled
```

### Step 5: SSL with Let's Encrypt

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## Option 4: Docker Deployment

### Step 1: Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Step 2: Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env.local
    restart: unless-stopped

  cron:
    image: curlimages/curl:latest
    depends_on:
      - app
    entrypoint: /bin/sh
    command: >
      -c "
      while true; do
        sleep 1800 && curl -X POST http://app:3000/api/race/schedule &
        sleep 300 && curl -X POST http://app:3000/api/race/start-scheduled &
        wait
      done
      "
    restart: unless-stopped
```

### Step 3: Deploy

```bash
docker-compose up -d
```

## Post-Deployment Checklist

- [ ] Verify environment variables are set correctly
- [ ] Test wallet connection on mainnet
- [ ] Schedule first race via /admin
- [ ] Verify cron jobs are running
- [ ] Test race registration with real wallet
- [ ] Monitor Supabase for database activity
- [ ] Set up error monitoring (Sentry, LogRocket, etc.)
- [ ] Configure custom domain
- [ ] Set up SSL certificate
- [ ] Test full race cycle end-to-end

## Monitoring

### Vercel

- Check deployment logs in Vercel dashboard
- Monitor cron job execution in "Cron Jobs" tab
- Set up Vercel Analytics

### Self-Hosted

```bash
# View PM2 logs
pm2 logs sperm-race

# Monitor PM2 status
pm2 monit

# Check cron logs
grep CRON /var/log/syslog
```

### Supabase

- Monitor database activity in Supabase dashboard
- Check API logs for errors
- Set up database backups

## Performance Optimization

### 1. Use a Custom RPC Endpoint

Free RPC endpoints have rate limits. Consider:
- [QuickNode](https://www.quicknode.com/)
- [Alchemy](https://www.alchemy.com/)
- [Helius](https://www.helius.dev/)

Update `.env.local`:
```env
NEXT_PUBLIC_SOLANA_RPC_URL=https://your-custom-rpc-endpoint.com
```

### 2. Enable Caching

Add to `next.config.ts`:

```typescript
const nextConfig = {
  // ... existing config
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, s-maxage=10, stale-while-revalidate=59',
        },
      ],
    },
  ],
};
```

### 3. Database Indexing

Ensure all indexes from `supabase-schema.sql` are created.

### 4. CDN for Static Assets

Vercel and Netlify handle this automatically. For self-hosted, use Cloudflare.

## Security Considerations

1. **Never expose service role key**: Only use in API routes, never in client code
2. **Rate limiting**: Implement rate limiting on API routes
3. **Input validation**: Validate all user inputs
4. **CORS**: Configure appropriate CORS policies
5. **Environment variables**: Never commit `.env.local` to git

## Scaling

### Database

- Upgrade Supabase plan for more connections
- Add read replicas for high traffic
- Implement connection pooling

### Application

- Use Vercel's Edge Functions for global distribution
- Implement Redis caching for frequently accessed data
- Consider serverless architecture for API routes

## Troubleshooting

### Cron jobs not running

- Check cron job logs
- Verify API endpoints are accessible
- Test endpoints manually with curl

### High RPC costs

- Implement caching for token balance checks
- Use webhooks instead of polling where possible
- Batch RPC requests

### Database connection issues

- Check Supabase connection limits
- Implement connection pooling
- Use Supabase's connection pooler

## Support

For deployment issues:
1. Check the logs first
2. Review environment variables
3. Test API endpoints manually
4. Open an issue on GitHub

---

Good luck with your deployment! 🚀
