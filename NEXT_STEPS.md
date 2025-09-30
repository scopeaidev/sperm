# ✅ Installation Complete! Next Steps

## ✅ What's Done

- ✅ Next.js project created
- ✅ Dependencies installed (@solana/web3.js, @supabase/supabase-js)
- ✅ All code files created
- ✅ `.env.local` file created
- ✅ No TypeScript errors

## 🎯 What You Need To Do Now

### 1. Set Up Supabase (5 minutes)

1. Go to https://supabase.com
2. Sign up / Log in
3. Click "New Project"
4. Choose a name and password
5. Wait for project to be created (~2 minutes)
6. Go to **SQL Editor** (left sidebar)
7. Click "New Query"
8. Open the file `supabase-schema.sql` in this project
9. Copy ALL the SQL code
10. Paste it into Supabase SQL Editor
11. Click **Run** (or press Cmd/Ctrl + Enter)
12. You should see "Success. No rows returned"

### 2. Get Supabase Credentials

Still in Supabase:

1. Go to **Settings** (gear icon in left sidebar)
2. Click **API**
3. Copy these 3 values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (under "Project API keys")
   - **service_role secret** key (click "Reveal" first)

### 3. Configure Environment Variables

Edit the `.env.local` file in this project:

```env
# Solana Configuration
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_TOKEN_MINT_ADDRESS=YOUR_TOKEN_MINT_ADDRESS_HERE

# Supabase Configuration (paste your values here)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Race Configuration
RACE_INTERVAL_MINUTES=30
MIN_TOKEN_AMOUNT=1
```

**Important:** Replace these values:
- `YOUR_TOKEN_MINT_ADDRESS_HERE` - Your SPL token mint address
- `NEXT_PUBLIC_SUPABASE_URL` - From Supabase Settings > API
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - From Supabase Settings > API
- `SUPABASE_SERVICE_ROLE_KEY` - From Supabase Settings > API

### 4. Start the Development Server

In your terminal, run:

```bash
npm run dev
```

You should see:
```
▲ Next.js 15.5.4
- Local:        http://localhost:3000
```

### 5. Open the Website

Open your browser and go to:
- **Main page:** http://localhost:3000
- **Admin panel:** http://localhost:3000/admin

### 6. Schedule Your First Race

1. Go to http://localhost:3000/admin
2. Click **"Schedule New Race"**
3. You should see: "✓ Race scheduled: #1 at [time]"

### 7. Test the Automatic Snapshot

Click **"Start Scheduled Races (Auto-Snapshot)"**

The system will:
- Query the Solana blockchain for all token holders
- Auto-register them for the race
- Run the race simulation
- Show the results

**Note:** If you're testing on devnet and don't have any token holders yet, you'll see "No token holders found". That's normal! You need to:
- Create a test token on devnet, OR
- Use your mainnet token (change `NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta`)

## 🎮 How to Test With Real Token Holders

### Option A: Use Your Mainnet Token

Edit `.env.local`:
```env
NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_TOKEN_MINT_ADDRESS=your_actual_token_mint_address
```

### Option B: Create Test Token on Devnet

1. Install Solana CLI:
   ```bash
   sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
   ```

2. Create a test token:
   ```bash
   solana config set --url devnet
   solana airdrop 2
   spl-token create-token --decimals 9
   ```

3. Mint tokens to test wallets:
   ```bash
   spl-token create-account <TOKEN_MINT_ADDRESS>
   spl-token mint <TOKEN_MINT_ADDRESS> 1000
   ```

4. Use that token mint address in `.env.local`

## 🚀 What Happens Next

Once you have token holders:

1. **Schedule races** - Every 30 minutes (or your configured interval)
2. **Automatic snapshot** - System queries blockchain right before race
3. **Auto-registration** - All token holders entered automatically
4. **Race runs** - Live animation on the website
5. **Results saved** - Leaderboard updates

## 🤖 Set Up Automation (Optional)

For fully automatic operation, see **DEPLOYMENT.md** for:
- Deploying to Vercel
- Setting up cron jobs
- Automatic race scheduling

## 📚 Documentation

- **START_HERE.md** - Quick overview
- **HOW_IT_WORKS.md** - Technical details
- **ARCHITECTURE.md** - System diagrams
- **DEPLOYMENT.md** - Production deployment

## ❓ Troubleshooting

### "No token holders found"
- Check your token mint address is correct
- Verify you're on the right network (devnet vs mainnet)
- Make sure wallets actually hold the token
- Check `MIN_TOKEN_AMOUNT` threshold

### Database errors
- Verify Supabase credentials in `.env.local`
- Make sure you ran the SQL schema
- Check Supabase logs in dashboard

### RPC errors
- Free RPC has rate limits
- Consider using paid RPC (QuickNode, Helius, Alchemy)
- Especially important for production

## 🎉 You're Ready!

Your automatic sperm race game is fully set up and ready to go!

**No wallet connection. No user registration. Just automatic racing!**

---

## Quick Command Reference

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Visit:
- Main page: http://localhost:3000
- Admin panel: http://localhost:3000/admin

