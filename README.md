# 🏁 Sperm Race Game - Solana Token Racing

A fully automated racing game where each sperm represents a Solana wallet address that holds your token. The system automatically queries the blockchain for all token holders right before each race starts - no user registration needed!

## Features

- 🎮 **Fully Automated**: Races run every 30 minutes with zero user interaction
- 📸 **Automatic Snapshot**: Queries blockchain for all token holders right before each race
- 💰 **Token-Based**: Every wallet holding your token automatically competes
- 🏆 **Leaderboard**: Track top winners and statistics
- 🎨 **Live Animation**: Watch sperm race in real-time with Canvas rendering
- 📊 **Race History**: View past races and results
- 🔐 **No Wallet Connection**: Completely passive - just hold tokens and watch!

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Blockchain**: Solana Web3.js, Wallet Adapter
- **Database**: Supabase (PostgreSQL)
- **Animation**: HTML5 Canvas

## Prerequisites

Before you begin, ensure you have:
- Node.js 18+ installed
- A Solana wallet (Phantom, Solflare, etc.)
- A Supabase account
- Your SPL token mint address

## Setup Instructions

### 1. Fix NPM Cache Permissions (if needed)

If you encountered npm permission errors during installation, run:

```bash
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"
```

### 2. Install Dependencies

```bash
npm install @solana/web3.js @solana/wallet-adapter-base @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @supabase/supabase-js
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the SQL schema from `supabase-schema.sql`
4. Get your project URL and anon key from Settings > API

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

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

### 5. Create Your First Race

You need to schedule the first race manually. You can do this by calling the API:

```bash
curl -X POST http://localhost:3000/api/race/schedule
```

Or set up a cron job to automatically schedule races every 30 minutes.

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your racing game!

## How It Works

### For Users

1. **Hold Tokens**: Simply hold the minimum required token amount in your wallet
2. **That's It**: You're automatically entered into every race - no registration needed!
3. **Watch**: Visit the website to view live race animations
4. **Win**: The winner is determined by the race simulation algorithm
5. **Check Leaderboard**: See your stats and compare with other holders

### Race Mechanics

- Races are scheduled every 30 minutes (configurable)
- **Right before each race starts**, the system queries the Solana blockchain for ALL wallet addresses holding your token
- All token holders are automatically registered as participants
- Each participant's sperm has randomized physics (speed, acceleration, boosts)
- The race simulation ensures fairness while maintaining excitement
- Winners are recorded in the database and displayed on the leaderboard

### API Endpoints

- `GET /api/race/current` - Get current or next race info
- `POST /api/race/snapshot` - Take snapshot of token holders and register them
- `POST /api/race/start-scheduled` - Auto-snapshot and start scheduled races
- `POST /api/race/schedule` - Schedule a new race
- `GET /api/race/history` - Get race history
- `GET /api/leaderboard` - Get top winners

## Automation

To fully automate the racing system, set up cron jobs or scheduled functions:

### Option 1: Vercel Cron Jobs

Add to `vercel.json`:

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

### Option 2: External Cron Service

Use services like:
- [cron-job.org](https://cron-job.org)
- [EasyCron](https://www.easycron.com)
- GitHub Actions

## Customization

### Adjust Race Frequency

Change `RACE_INTERVAL_MINUTES` in `.env.local`

### Modify Race Physics

Edit constants in `lib/raceEngine.ts`:
- `BASE_SPEED` - Base movement speed
- `SPEED_VARIANCE` - Random speed variation
- `RANDOM_BOOST_CHANCE` - Probability of speed boost
- `RANDOM_SLOWDOWN_CHANCE` - Probability of slowdown

### Change Visual Style

Modify the Canvas rendering in `components/RaceTrack.tsx`

### Token Requirements

Adjust `MIN_TOKEN_AMOUNT` in `.env.local`

## Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Make sure to add all environment variables in the Vercel dashboard.

### Deploy to Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Self-hosted with Docker

## Troubleshooting

### "No upcoming race found"

Run the schedule API to create a race:
```bash
curl -X POST http://localhost:3000/api/race/schedule
```

### "Wallet does not hold the required token amount"

- Ensure your wallet has the minimum token amount
- Verify the `NEXT_PUBLIC_TOKEN_MINT_ADDRESS` is correct
- Check you're on the correct network (devnet/mainnet)

### Canvas not rendering

- Check browser console for errors
- Ensure `RaceTrack` component is receiving racers data
- Try refreshing the page

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for your own token racing game!

## Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ for the Solana community
