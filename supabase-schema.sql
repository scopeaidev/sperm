-- Sperm Race Game Database Schema

-- Table for storing participant wallet addresses and their token holdings
CREATE TABLE IF NOT EXISTS participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address TEXT UNIQUE NOT NULL,
    token_balance NUMERIC DEFAULT 0,
    total_races_entered INTEGER DEFAULT 0,
    total_wins INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for storing race information
CREATE TABLE IF NOT EXISTS races (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    race_number INTEGER UNIQUE NOT NULL,
    scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'scheduled', -- scheduled, in_progress, completed, cancelled
    winner_wallet_address TEXT,
    total_participants INTEGER DEFAULT 0,
    race_duration_seconds NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for storing race participants (many-to-many relationship)
CREATE TABLE IF NOT EXISTS race_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    race_id UUID REFERENCES races(id) ON DELETE CASCADE,
    participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
    wallet_address TEXT NOT NULL,
    position INTEGER, -- Final position in the race (1 = winner)
    finish_time NUMERIC, -- Time taken to finish in seconds
    sperm_color TEXT, -- Visual identifier for the sperm
    lane_number INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(race_id, participant_id)
);

-- Table for storing race events/movements (for replay functionality)
CREATE TABLE IF NOT EXISTS race_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    race_id UUID REFERENCES races(id) ON DELETE CASCADE,
    participant_id UUID REFERENCES participants(id) ON DELETE CASCADE,
    event_time NUMERIC NOT NULL, -- Time in seconds from race start
    position_x NUMERIC NOT NULL,
    position_y NUMERIC NOT NULL,
    speed NUMERIC,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_races_status ON races(status);
CREATE INDEX IF NOT EXISTS idx_races_scheduled_time ON races(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_race_participants_race_id ON race_participants(race_id);
CREATE INDEX IF NOT EXISTS idx_race_participants_wallet ON race_participants(wallet_address);
CREATE INDEX IF NOT EXISTS idx_participants_wallet ON participants(wallet_address);
CREATE INDEX IF NOT EXISTS idx_race_events_race_id ON race_events(race_id);

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_participants_updated_at
    BEFORE UPDATE ON participants
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to get next race number
CREATE OR REPLACE FUNCTION get_next_race_number()
RETURNS INTEGER AS $$
DECLARE
    next_num INTEGER;
BEGIN
    SELECT COALESCE(MAX(race_number), 0) + 1 INTO next_num FROM races;
    RETURN next_num;
END;
$$ LANGUAGE plpgsql;

-- View for leaderboard
CREATE OR REPLACE VIEW leaderboard AS
SELECT 
    p.wallet_address,
    p.total_races_entered,
    p.total_wins,
    CASE 
        WHEN p.total_races_entered > 0 
        THEN ROUND((p.total_wins::NUMERIC / p.total_races_entered::NUMERIC) * 100, 2)
        ELSE 0 
    END as win_percentage,
    p.created_at
FROM participants p
WHERE p.total_races_entered > 0
ORDER BY p.total_wins DESC, win_percentage DESC;

