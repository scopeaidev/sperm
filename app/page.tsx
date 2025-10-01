'use client';

import { useState, useEffect } from 'react';
import RaceTrack from '@/components/RaceTrack';
import TopBar from '@/components/TopBar';
import Card from '@/components/Card';
import HUD from '@/components/HUD';
import { SpermRacer, Race } from '@/lib/types';
import { initializeRacers } from '@/lib/raceEngine';

export default function Home() {
  const [currentRace, setCurrentRace] = useState<Race | null>(null);
  const [racers, setRacers] = useState<SpermRacer[]>([]);
  const [isRacing, setIsRacing] = useState(false);
  const [timeUntilRace, setTimeUntilRace] = useState<string>('');
  const [winner, setWinner] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [raceHistory, setRaceHistory] = useState<any[]>([]);

  // Fetch current race
  const fetchCurrentRace = async () => {
    try {
      const response = await fetch('/api/race/current');
      if (response.ok) {
        const data = await response.json();
        setCurrentRace(data.race);

        if (data.race.race_participants) {
          const walletAddresses = data.race.race_participants.map((p: any) => p.wallet_address);
          const initializedRacers = initializeRacers(walletAddresses);

          // Apply colors from database
          const racersWithColors = initializedRacers.map((racer, index) => ({
            ...racer,
            color: data.race.race_participants[index]?.sperm_color || racer.color,
          }));

          setRacers(racersWithColors);
        }

        if (data.status === 'in_progress') {
          setIsRacing(true);
        }
      }
    } catch (error) {
      console.error('Error fetching current race:', error);
    }
  };

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard?limit=10');
      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data.leaderboard);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    }
  };

  // Fetch race history
  const fetchRaceHistory = async () => {
    try {
      const response = await fetch('/api/race/history?limit=5');
      if (response.ok) {
        const data = await response.json();
        setRaceHistory(data.races);
      }
    } catch (error) {
      console.error('Error fetching race history:', error);
    }
  };



  // Handle race completion
  const handleRaceComplete = (winnerAddress: string) => {
    setWinner(winnerAddress);
    setIsRacing(false);
    setTimeout(() => {
      fetchCurrentRace();
      fetchLeaderboard();
      fetchRaceHistory();
    }, 3000);
  };

  // Update countdown timer
  useEffect(() => {
    if (!currentRace || currentRace.status !== 'scheduled') return;

    const interval = setInterval(() => {
      const now = new Date();
      const raceTime = new Date(currentRace.scheduled_time);
      const diff = raceTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeUntilRace('Race starting soon...');
        clearInterval(interval);
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeUntilRace(`${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [currentRace]);

  // Initial data fetch
  useEffect(() => {
    fetchCurrentRace();
    fetchLeaderboard();
    fetchRaceHistory();

    const interval = setInterval(() => {
      fetchCurrentRace();
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 p-4">
        <TopBar
          title="🏁 Sperm Race Game"
          subtitle="Auto-racing all token holders every 30 minutes"
        />
      </div>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Race Info Section */}
        <Card
          title={currentRace ? `Race #${currentRace.race_number}` : 'No Active Race'}
          background="active"
          className="text-center mb-8"
        >
          <div className="flex flex-col gap-4">
            {currentRace && currentRace.status === 'scheduled' && (
              <div className="ds-label text-white/90">
                Next race in: <span className="font-mono text-green-400">{timeUntilRace}</span>
              </div>
            )}
            {currentRace && currentRace.status === 'in_progress' && (
              <div className="ds-label text-yellow-400 animate-ds-pulse">
                🏁 Race in Progress!
              </div>
            )}
            
            <HUD 
              items={[
                {
                  type: 'badge',
                  label: 'Race',
                  value: currentRace ? `#${currentRace.race_number}` : 'N/A',
                },
                {
                  type: 'coin',
                  label: 'Participants',
                  value: currentRace?.total_participants || 0,
                },
              ]} 
              className="justify-center"
            />
            
            {currentRace && (
              <div className="text-sm text-white/80 bg-blue-500/10 border border-blue-500/30 rounded-xl p-3">
                <p className="font-semibold text-blue-300 mb-1">ℹ️ How it works:</p>
                <p>All wallet addresses holding your token are automatically entered into each race. No registration needed!</p>
              </div>
            )}
          </div>
        </Card>

        {/* Race Track */}
        {racers.length > 0 && (
          <div className="mb-8">
            <RaceTrack
              racers={racers}
              isRacing={isRacing}
              onRaceComplete={handleRaceComplete}
            />

            {winner && (
              <Card
                title="🏆 Winner!"
                background="active"
                className="text-center mt-4"
                style={{ background: 'rgba(255, 193, 7, 0.2)', border: '2px solid #ffc107' }}
              >
                <p className="font-mono text-white m-0">{winner}</p>
              </Card>
            )}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Leaderboard */}
          <Card
            title="🏆 Leaderboard"
            background="inactive"
          >
            <div className="flex flex-col gap-2">
              {leaderboard.map((entry, index) => (
                <div 
                  key={index} 
                  className="flex justify-between items-center p-3 bg-white/10 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg text-white">
                      {index + 1}
                    </span>
                    <span className="font-mono text-sm text-white/90">
                      {entry.wallet_address.slice(0, 4)}...{entry.wallet_address.slice(-4)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-bold">
                      {entry.total_wins} wins
                    </div>
                    <div className="text-xs text-white/60">
                      {entry.win_percentage}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Races */}
          <Card
            title="📜 Recent Races"
            background="inactive"
          >
            <div className="flex flex-col gap-2">
              {raceHistory.map((race, index) => (
                <div key={index} className="p-3 bg-white/10 rounded-xl">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-white">Race #{race.race_number}</span>
                    <span className="text-xs text-white/60">
                      {new Date(race.end_time).toLocaleString()}
                    </span>
                  </div>
                  {race.winner_wallet_address && (
                    <div className="text-sm mb-1">
                      <span className="text-yellow-400">Winner: </span>
                      <span className="font-mono text-xs text-white/90">
                        {race.winner_wallet_address.slice(0, 4)}...{race.winner_wallet_address.slice(-4)}
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-white/60">
                    {race.total_participants} participants
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
