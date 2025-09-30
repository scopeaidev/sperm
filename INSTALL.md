# 📦 Installation Instructions

## Step 1: Fix NPM Permissions

You need to run this command in your terminal (it will ask for your password):

```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
```

This fixes the permission issue with your npm cache.

## Step 2: Install Required Dependencies

Since we don't use wallet connection, we only need these packages:

```bash
npm install @solana/web3.js @supabase/supabase-js
```

**Note:** The wallet adapter packages are NOT needed since users don't connect wallets!

## Step 3: Set Up Environment Variables

Create `.env.local` file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your values:

```env
# Solana Configuration
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_TOKEN_MINT_ADDRESS=YOUR_TOKEN_MINT_ADDRESS_HERE

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Race Configuration
RACE_INTERVAL_MINUTES=30
MIN_TOKEN_AMOUNT=1
```

## Step 4: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create account
2. Create new project
3. Go to SQL Editor
4. Copy contents of `supabase-schema.sql` and run it
5. Go to Settings > API and copy your credentials

## Step 5: Start Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Step 6: Schedule First Race

Go to http://localhost:3000/admin and click "Schedule New Race"

## Step 7: Test It

Click "Start Scheduled Races (Auto-Snapshot)" in admin panel

The system will:
- Query blockchain for all token holders
- Auto-register them
- Run the race
- Show results

## That's It!

No wallet connection needed. Just watch the races!

---

## If You Still Get NPM Errors

Try clearing the npm cache completely:

```bash
sudo rm -rf ~/.npm
npm cache clean --force
npm install @solana/web3.js @supabase/supabase-js
```

Or use yarn instead:

```bash
npm install -g yarn
yarn add @solana/web3.js @supabase/supabase-js
```

