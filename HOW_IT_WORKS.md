# 🎮 How the Automatic Sperm Race Game Works

## Overview

This is a **fully automated** racing game where wallet addresses holding your Solana token compete against each other. The key feature is that **no user interaction is required** - the system automatically queries the blockchain for all token holders right before each race.

## The Automatic Flow

### 1. Schedule a Race (Every 30 minutes)

```
Admin or Cron Job → POST /api/race/schedule
```

- Creates a new race entry in the database
- Sets the scheduled time (e.g., next 30-minute mark)
- Status: `scheduled`
- No participants yet

### 2. Race Time Arrives

```
Cron Job → POST /api/race/start-scheduled
```

This is where the magic happens!

### 3. Automatic Snapshot (Right Before Race)

When the race is about to start, the system:

**a) Queries the Solana Blockchain**
```typescript
// Fetches ALL token accounts for your token mint
const accounts = await connection.getProgramAccounts(
  SPL_TOKEN_PROGRAM_ID,
  {
    filters: [
      { dataSize: 165 },
      { memcmp: { offset: 0, bytes: YOUR_TOKEN_MINT } }
    ]
  }
);
```

**b) Parses Token Holders**
- Extracts owner addresses from each token account
- Calculates token balance for each owner
- Filters out holders below minimum threshold
- Groups multiple accounts by owner

**c) Auto-Registers All Holders**
```typescript
for (const holder of tokenHolders) {
  // Create/update participant in database
  // Register them for this specific race
  // Assign lane number and sperm color
}
```

### 4. Race Simulation Runs

```typescript
// Initialize racers with physics
const racers = initializeRacers(walletAddresses);

// Simulate the race
const { results, winner } = simulateRace(racers);
```

- Each wallet gets a sperm with randomized physics
- Race simulation runs with:
  - Base speed + variance
  - Random boosts and slowdowns
  - Acceleration and friction
  - Fair but exciting outcomes

### 5. Results Recorded

- Winner determined
- All positions and finish times saved
- Participant stats updated
- Leaderboard refreshed

### 6. Display on Website

Users visiting the site see:
- Live race animation (if race is in progress)
- Countdown to next race
- Current participants
- Leaderboard
- Race history

## Key Components

### Blockchain Query (`lib/solana.ts`)

```typescript
export const getAllTokenHolders = async () => {
  // Queries Solana blockchain
  // Returns: [{ address: string, balance: number }]
}
```

**Important**: This is the core function that makes the system automatic. It:
- Connects to Solana RPC
- Queries all token accounts for your mint
- Parses raw account data
- Returns list of all holders

### Race Engine (`lib/raceEngine.ts`)

```typescript
export const simulateRace = (racers) => {
  // Physics simulation
  // Returns winner and all results
}
```

Handles:
- Sperm movement physics
- Random events (boosts, slowdowns)
- Winner determination
- Fair competition

### Auto-Start API (`app/api/race/start-scheduled/route.ts`)

The automation endpoint that:
1. Finds races scheduled to start
2. Takes blockchain snapshot
3. Registers all token holders
4. Runs race simulation
5. Records results

### Database Schema

**races** - Race information
**participants** - Unique wallet addresses
**race_participants** - Many-to-many relationship
**leaderboard** - View of top winners

## User Experience

### For Token Holders

1. Buy/hold your token
2. That's it! They're automatically in every race
3. Visit website to watch races
4. Check leaderboard for stats

**No wallet connection needed!**
**No registration needed!**
**No user action needed!**

### For Spectators

- Visit the website anytime
- Watch live races
- See leaderboard
- View race history
- No interaction required

## Automation Setup

### Option 1: Vercel Cron (Recommended)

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

Use cron-job.org or similar:
- Call `/api/race/schedule` every 30 minutes
- Call `/api/race/start-scheduled` every 5 minutes

### Option 3: Server Crontab

```bash
*/30 * * * * curl -X POST https://yourdomain.com/api/race/schedule
*/5 * * * * curl -X POST https://yourdomain.com/api/race/start-scheduled
```

## Technical Details

### Why Query Right Before Race?

1. **Real-time accuracy**: Token holdings change constantly
2. **No stale data**: Always reflects current holders
3. **Fair competition**: Can't game the system by buying/selling after registration
4. **Automatic inclusion**: New holders automatically participate

### Performance Considerations

**Blockchain Query**:
- Can be slow with many token holders
- May hit RPC rate limits
- Consider using paid RPC endpoint (QuickNode, Helius)

**Database**:
- Indexed for fast queries
- Handles thousands of participants
- Efficient many-to-many relationships

**Race Simulation**:
- Runs in milliseconds
- Deterministic but fair
- Can handle 100+ racers easily

### Scalability

**Small Token (< 100 holders)**:
- Free RPC works fine
- Instant snapshots
- No issues

**Medium Token (100-1000 holders)**:
- Consider paid RPC
- Snapshots take 5-10 seconds
- Still very manageable

**Large Token (1000+ holders)**:
- Paid RPC required
- May need to optimize query
- Consider caching strategies
- Might limit to top N holders

## Security

### No User Input = No Attack Surface

Since users don't interact with the system:
- No wallet connection exploits
- No registration spam
- No front-running
- No gaming the system

### Admin Panel

- Should be password protected in production
- Only needs to schedule races
- Can't manipulate results (simulation is deterministic)

### Blockchain Data

- Read-only queries
- No transactions required
- No private keys needed
- Completely safe

## Customization

### Race Frequency

Change `RACE_INTERVAL_MINUTES` in `.env.local`

### Minimum Token Amount

Change `MIN_TOKEN_AMOUNT` to filter holders

### Race Physics

Edit constants in `lib/raceEngine.ts`:
- `BASE_SPEED`
- `SPEED_VARIANCE`
- `RANDOM_BOOST_CHANCE`
- etc.

### Visual Style

Modify `components/RaceTrack.tsx` for custom animations

## Monitoring

### Check Race Status

Visit `/admin` to see:
- Scheduled races
- Participant counts
- Recent results

### Logs

Check your deployment logs for:
- Snapshot results
- Token holder counts
- Race completions
- Any errors

### Database

Monitor Supabase dashboard for:
- Race records
- Participant growth
- Query performance

## Troubleshooting

### No Token Holders Found

- Verify token mint address
- Check network (devnet vs mainnet)
- Ensure wallets actually hold tokens
- Check minimum token amount threshold

### RPC Errors

- Rate limited on free RPC
- Use paid RPC provider
- Reduce query frequency

### Race Not Starting

- Check cron jobs are running
- Verify race is scheduled
- Check API logs for errors
- Ensure database connection works

---

## Summary

This system is **completely automatic**:

1. ✅ Races scheduled automatically (cron)
2. ✅ Token holders queried automatically (blockchain snapshot)
3. ✅ Participants registered automatically (no user action)
4. ✅ Races run automatically (simulation)
5. ✅ Results recorded automatically (database)
6. ✅ Leaderboard updated automatically (views)

**Users just hold tokens and watch races happen!**

