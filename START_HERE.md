# 🚀 START HERE - Quick Setup Guide

## What You Have

A **fully automatic** sperm racing game that:
- ✅ Queries blockchain for ALL token holders before each race
- ✅ Auto-registers them (no user action needed)
- ✅ Displays live race on website
- ✅ **NO wallet connection required!**

## 3-Step Setup

### Step 1: Fix NPM & Install Dependencies

Run these commands in your terminal:

```bash
# Fix npm permissions (will ask for password)
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"

# Install only what we need
npm install @solana/web3.js @supabase/supabase-js
```

**Note:** We DON'T need wallet adapter packages since users don't connect wallets!

### Step 2: Set Up Supabase Database

1. Go to [supabase.com](https://supabase.com)
2. Create free account + new project
3. Go to **SQL Editor**
4. Copy/paste contents of `supabase-schema.sql`
5. Click **Run**
6. Go to **Settings > API** and copy:
   - Project URL
   - `anon` `public` key  
   - `service_role` `secret` key

### Step 3: Configure Environment

```bash
# Copy example file
cp .env.local.example .env.local

# Edit .env.local with your values
```

**Required settings:**
```env
NEXT_PUBLIC_TOKEN_MINT_ADDRESS=your_token_mint_address
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Run It!

```bash
npm run dev
```

Open http://localhost:3000

## Test It!

1. Go to http://localhost:3000/admin
2. Click **"Schedule New Race"**
3. Click **"Start Scheduled Races (Auto-Snapshot)"**
4. Watch the magic! ✨

The system will:
- Query blockchain for all token holders
- Auto-register them
- Run the race
- Display live animation

## What Users See

Users just visit the website and see:
- Live race animation
- Countdown to next race  
- Leaderboard
- Race history

**No buttons to click. No wallet to connect. Just watch!**

## How It Works

```
Every 30 minutes:
┌─────────────────────────────────────┐
│ 1. Race scheduled                   │
│ 2. Race time arrives                │
│ 3. System queries Solana blockchain │
│ 4. Gets ALL token holder addresses  │
│ 5. Auto-registers them all          │
│ 6. Runs race simulation             │
│ 7. Displays live on website         │
│ 8. Updates leaderboard              │
└─────────────────────────────────────┘
```

## Troubleshooting

### NPM Permission Errors
```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
```

### Still Having Issues?
```bash
sudo rm -rf ~/.npm
npm cache clean --force
npm install @solana/web3.js @supabase/supabase-js
```

### "No token holders found"
- Check your token mint address is correct
- Verify you're on the right network (devnet/mainnet)
- Make sure wallets actually hold the token

## Files to Check

- **INSTALL.md** - Detailed installation guide
- **HOW_IT_WORKS.md** - Technical explanation
- **ARCHITECTURE.md** - System diagrams
- **FINAL_SUMMARY.md** - Complete overview

## Key Files in the Code

**Blockchain Query:**
- `lib/solana.ts` - `getAllTokenHolders()` function

**Auto-Start Race:**
- `app/api/race/start-scheduled/route.ts` - Takes snapshot & starts race

**Display:**
- `app/page.tsx` - Main race view (no wallet connection!)
- `components/RaceTrack.tsx` - Live animation

## What's Different From Normal Games

**Normal Game:**
- User connects wallet ❌
- User clicks "Register" ❌  
- User waits for race ❌
- Manual participation ❌

**Your Game:**
- System queries blockchain ✅
- All holders auto-entered ✅
- Races happen automatically ✅
- Zero user interaction ✅

## Ready to Deploy?

See **DEPLOYMENT.md** for production setup with:
- Vercel deployment
- Automatic cron jobs
- Custom domain
- SSL setup

---

## Need Help?

1. Check **INSTALL.md** for detailed steps
2. Check **HOW_IT_WORKS.md** for technical details
3. Check the code comments
4. All documentation is in the root folder

**You're all set! Just install dependencies and configure .env.local** 🎮🏁

