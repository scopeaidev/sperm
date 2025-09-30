# 🚀 Quick Start Guide

Get your fully automated Sperm Race Game up and running in 10 minutes!

**No wallet connection needed - the system automatically queries all token holders!**

## Step 1: Fix NPM Permissions (if needed)

If you saw npm permission errors, run:

```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
```

## Step 2: Install Dependencies

```bash
npm install @solana/web3.js @solana/wallet-adapter-base @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @supabase/supabase-js
```

## Step 3: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to SQL Editor
4. Copy and paste the contents of `supabase-schema.sql`
5. Click "Run"
6. Go to Settings > API and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` `secret` key

## Step 4: Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# For testing, you can use devnet
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com

# Replace with your actual token mint address
# For testing, you can use any valid SPL token on devnet
NEXT_PUBLIC_TOKEN_MINT_ADDRESS=YOUR_TOKEN_MINT_ADDRESS

# Paste your Supabase credentials here
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Race settings
RACE_INTERVAL_MINUTES=30
MIN_TOKEN_AMOUNT=1
```

## Step 5: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Step 6: Create Your First Race

Open [http://localhost:3000/admin](http://localhost:3000/admin)

Click "Schedule New Race"

## Step 7: Test the Game

1. Make sure you have some wallets with the test token (see "Getting Test Tokens" below)
2. Go back to admin panel and click "Start Scheduled Races (Auto-Snapshot)"
3. The system will automatically query all token holders and start the race
4. Watch the sperm race on the main page!
5. Check the leaderboard to see the winner

## Getting Test Tokens

### For Devnet Testing:

1. Get devnet SOL from [solfaucet.com](https://solfaucet.com)
2. Create a test SPL token:
   ```bash
   # Install Solana CLI
   sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
   
   # Create a test token
   spl-token create-token --decimals 9
   
   # Mint some tokens to your wallet
   spl-token create-account <TOKEN_MINT_ADDRESS>
   spl-token mint <TOKEN_MINT_ADDRESS> 1000
   ```

3. Use the token mint address in your `.env.local`

### For Mainnet:

Use your actual token mint address and set:
```env
NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

## Automation (Optional)

### Quick Automation with Cron

Create a simple bash script `auto-race.sh`:

```bash
#!/bin/bash
# Schedule races every 30 minutes
curl -X POST http://localhost:3000/api/race/schedule

# Start scheduled races every 5 minutes
curl -X POST http://localhost:3000/api/race/start-scheduled
```

Add to crontab:
```bash
crontab -e
```

Add these lines:
```
*/30 * * * * /path/to/auto-race.sh schedule
*/5 * * * * /path/to/auto-race.sh start
```

## Troubleshooting

### "No upcoming race found"
- Go to /admin and click "Schedule New Race"

### "No token holders found"
- Make sure your token mint address is correct
- Verify you're on the right network (devnet/mainnet)
- Check that wallets actually hold the token (use Solana Explorer)
- Ensure MIN_TOKEN_AMOUNT is set correctly

### Canvas not showing
- Check browser console for errors
- Make sure the race has participants (check admin panel)
- Try refreshing the page

### Database errors
- Verify Supabase credentials in .env.local
- Check that the SQL schema was run successfully
- Look at Supabase logs in the dashboard

### RPC errors
- You may be hitting rate limits on free RPC endpoints
- Consider using a paid RPC provider (QuickNode, Helius, Alchemy)
- The snapshot process queries the blockchain heavily

## Next Steps

1. **Customize the game**: Edit `lib/raceEngine.ts` to change race physics
2. **Style it**: Modify `components/RaceTrack.tsx` for custom visuals
3. **Add features**: Prize distribution, NFT rewards, etc.
4. **Deploy**: Push to Vercel or your preferred hosting platform

## Need Help?

- Check the full README.md for detailed documentation
- Open an issue on GitHub
- Join the community Discord (if available)

---

Happy Racing! 🏁🎮
