# 🏗️ System Architecture

## High-Level Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         CRON JOB                                │
│                    (Every 30 minutes)                           │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Schedule New Race   │
              │  /api/race/schedule  │
              └──────────┬───────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │   Race Created in    │
              │   Database (status:  │
              │     'scheduled')     │
              └──────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                         CRON JOB                                │
│                     (Every 5 minutes)                           │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
         ┌───────────────────────────────┐
         │  Check for Scheduled Races    │
         │  /api/race/start-scheduled    │
         └───────────┬───────────────────┘
                     │
                     ▼
         ┌───────────────────────────────┐
         │  Is race time <= now?         │
         └───────────┬───────────────────┘
                     │
                     ▼ YES
         ┌───────────────────────────────┐
         │  🔍 BLOCKCHAIN SNAPSHOT       │
         │  Query Solana for ALL token   │
         │  holders (getAllTokenHolders) │
         └───────────┬───────────────────┘
                     │
                     ▼
         ┌───────────────────────────────┐
         │  Parse Token Accounts         │
         │  - Extract owner addresses    │
         │  - Calculate balances         │
         │  - Filter by minimum amount   │
         └───────────┬───────────────────┘
                     │
                     ▼
         ┌───────────────────────────────┐
         │  Auto-Register All Holders    │
         │  - Create/update participants │
         │  - Assign lane numbers        │
         │  - Assign sperm colors        │
         └───────────┬───────────────────┘
                     │
                     ▼
         ┌───────────────────────────────┐
         │  Run Race Simulation          │
         │  - Initialize racers          │
         │  - Apply physics              │
         │  - Determine winner           │
         └───────────┬───────────────────┘
                     │
                     ▼
         ┌───────────────────────────────┐
         │  Save Results                 │
         │  - Update race status         │
         │  - Record winner              │
         │  - Update leaderboard         │
         └───────────────────────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                         USERS                                   │
│                  (Visit Website Anytime)                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │   View Main Page     │
              │   - See live races   │
              │   - View countdown   │
              │   - Check leaderboard│
              │   - Browse history   │
              └──────────────────────┘
```

## Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │  app/page.tsx│  │ RaceTrack.tsx│  │ admin/page   │        │
│  │              │  │              │  │              │        │
│  │ - Race info  │  │ - Canvas     │  │ - Schedule   │        │
│  │ - Countdown  │  │ - Animation  │  │ - Start      │        │
│  │ - Leaderboard│  │ - Physics    │  │ - Monitor    │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ API Calls
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API ROUTES (Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  /api/race/schedule          - Schedule new race               │
│  /api/race/start-scheduled   - Auto-snapshot & start           │
│  /api/race/snapshot          - Manual snapshot                 │
│  /api/race/current           - Get current race                │
│  /api/race/history           - Get race history                │
│  /api/leaderboard            - Get leaderboard                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   lib/       │    │   lib/       │    │   lib/       │
│   solana.ts  │    │   raceEngine │    │   supabase   │
│              │    │              │    │              │
│ - Query      │    │ - Physics    │    │ - Database   │
│   blockchain │    │ - Simulation │    │   queries    │
│ - Get holders│    │ - Winner     │    │ - CRUD ops   │
└──────────────┘    └──────────────┘    └──────────────┘
        │                                       │
        │                                       │
        ▼                                       ▼
┌──────────────┐                      ┌──────────────┐
│   Solana     │                      │   Supabase   │
│   Blockchain │                      │   PostgreSQL │
│              │                      │              │
│ - Token      │                      │ - races      │
│   accounts   │                      │ - participants│
│ - Balances   │                      │ - results    │
└──────────────┘                      └──────────────┘
```

## Data Flow: Blockchain Snapshot

```
┌─────────────────────────────────────────────────────────────────┐
│                    BLOCKCHAIN SNAPSHOT                          │
└─────────────────────────────────────────────────────────────────┘

1. Query Solana
   ↓
   connection.getProgramAccounts(SPL_TOKEN_PROGRAM)
   ↓
   Filter by: Token Mint Address
   ↓
   Returns: All token accounts

2. Parse Accounts
   ↓
   For each account:
   - Extract owner address (bytes 32-64)
   - Extract amount (bytes 64-72)
   - Calculate balance (amount / 10^decimals)
   ↓
   Group by owner address
   ↓
   Sum balances per owner

3. Filter Holders
   ↓
   Keep only holders with balance >= MIN_TOKEN_AMOUNT
   ↓
   Sort by balance (descending)

4. Result
   ↓
   [
     { address: "ABC...", balance: 1000 },
     { address: "DEF...", balance: 500 },
     { address: "GHI...", balance: 100 },
     ...
   ]

5. Auto-Register
   ↓
   For each holder:
   - Create/update participant record
   - Create race_participant entry
   - Assign lane number
   - Assign sperm color
```

## Database Schema

```
┌─────────────────────────────────────────────────────────────────┐
│                         TABLES                                  │
└─────────────────────────────────────────────────────────────────┘

participants
├── id (UUID)
├── wallet_address (TEXT, UNIQUE)
├── token_balance (NUMERIC)
├── total_races_entered (INTEGER)
├── total_wins (INTEGER)
└── timestamps

races
├── id (UUID)
├── race_number (INTEGER, UNIQUE)
├── scheduled_time (TIMESTAMP)
├── start_time (TIMESTAMP)
├── end_time (TIMESTAMP)
├── status (TEXT: scheduled/in_progress/completed/cancelled)
├── winner_wallet_address (TEXT)
├── total_participants (INTEGER)
└── race_duration_seconds (NUMERIC)

race_participants (Many-to-Many)
├── id (UUID)
├── race_id (FK → races)
├── participant_id (FK → participants)
├── wallet_address (TEXT)
├── position (INTEGER)
├── finish_time (NUMERIC)
├── sperm_color (TEXT)
└── lane_number (INTEGER)

┌─────────────────────────────────────────────────────────────────┐
│                         VIEWS                                   │
└─────────────────────────────────────────────────────────────────┘

leaderboard
├── wallet_address
├── total_races_entered
├── total_wins
└── win_percentage (calculated)
```

## Race Simulation Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    RACE SIMULATION                              │
└─────────────────────────────────────────────────────────────────┘

1. Initialize Racers
   ↓
   For each wallet address:
   - Create SpermRacer object
   - Set initial position (x=0, y=lane)
   - Set initial speed (0)
   - Assign color
   - Set progress (0%)

2. Physics Loop (60 FPS)
   ↓
   For each frame (deltaTime = 0.016s):
     For each racer:
       - Calculate target speed (BASE + variance)
       - Apply random events (boost/slowdown)
       - Update speed (acceleration + friction)
       - Update position (x += speed * deltaTime)
       - Calculate progress (x / trackLength * 100)
       - Check if finished (progress >= 100)
   ↓
   Continue until all finished or timeout

3. Determine Results
   ↓
   Sort racers by finish time
   ↓
   Assign positions (1st, 2nd, 3rd, ...)
   ↓
   Return winner and all results

4. Save to Database
   ↓
   Update race record with winner
   ↓
   Update race_participants with positions
   ↓
   Update participant stats (total_wins)
```

## Automation Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AUTOMATION OPTIONS                           │
└─────────────────────────────────────────────────────────────────┘

Option 1: Vercel Cron
┌──────────────┐
│ Vercel Cron  │
│ (Built-in)   │
└──────┬───────┘
       │
       ├─→ Every 30 min: POST /api/race/schedule
       └─→ Every 5 min:  POST /api/race/start-scheduled

Option 2: External Cron Service
┌──────────────┐
│ cron-job.org │
│ EasyCron     │
└──────┬───────┘
       │
       ├─→ HTTP POST to your domain
       └─→ Configurable schedules

Option 3: Server Crontab
┌──────────────┐
│ Linux Cron   │
│ (crontab)    │
└──────┬───────┘
       │
       ├─→ */30 * * * * curl POST /api/race/schedule
       └─→ */5 * * * * curl POST /api/race/start-scheduled
```

## Security Model

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                            │
└─────────────────────────────────────────────────────────────────┘

Public Access (No Auth Required)
├── View races
├── View leaderboard
├── View history
└── Watch animations

Admin Access (Should be Protected)
├── Schedule races
├── Start races manually
└── View admin panel

Database Access
├── Public API: Supabase anon key (read-only queries)
└── Service API: Service role key (write operations)

Blockchain Access
├── Read-only queries
├── No private keys needed
└── No transactions required

No User Input = No Attack Surface
├── No wallet connection exploits
├── No registration spam
├── No SQL injection (parameterized queries)
└── No front-running possible
```

## Performance Considerations

```
┌─────────────────────────────────────────────────────────────────┐
│                    PERFORMANCE FACTORS                          │
└─────────────────────────────────────────────────────────────────┘

Blockchain Query Speed
├── Free RPC: ~5-10 seconds for 100 holders
├── Paid RPC: ~1-2 seconds for 100 holders
└── Scales linearly with holder count

Database Performance
├── Indexed queries: < 100ms
├── Handles 1000+ participants easily
└── Supabase auto-scaling

Race Simulation
├── Runs in milliseconds
├── Can handle 100+ racers
└── Deterministic but fair

Frontend Rendering
├── Canvas animation: 60 FPS
├── Smooth for 50+ racers
└── Degrades gracefully with more
```

---

This architecture provides a fully automated, scalable, and secure racing game that requires zero user interaction!

