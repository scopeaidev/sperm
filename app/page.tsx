'use client';

import { useState, useEffect } from 'react';
import RaceTrack from '@/components/RaceTrack';
import CandyNavigation from '@/components/CandyNavigation';
import CandyHUD from '@/components/CandyHUD';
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
  const [activeTab, setActiveTab] = useState<'hanger' | 'pass' | 'store'>('hanger');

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
    <div className="min-h-screen bg-candy-gradient">
      {/* HUD */}
      <CandyHUD badges={5} coins={1250} tokens={42} />
      
      {/* Header */}
      <header className="sticky top-0 z-50 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-4xl font-black text-candy-bold text-candy-black text-candy-glow">
            🏁 SPERM RACE
          </h1>
          <div className="candy-pill">
            <span className="candy-icon-small">⚡</span>
            <span className="text-sm">Auto-racing every 30min</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 pb-24">
        {/* Race Info Section */}
        <div className="mb-8 candy-card-premium p-8 shadow-candy-strong animate-candy-glow">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl candy-title mb-3">
                {currentRace ? `RACE #${currentRace.race_number}` : 'NO ACTIVE RACE'}
              </h2>
              {currentRace && currentRace.status === 'scheduled' && (
                <p className="text-xl text-candy-black">
                  Next race in: <span className="font-mono text-candy-hot-pink font-bold">{timeUntilRace}</span>
                </p>
              )}
              {currentRace && currentRace.status === 'in_progress' && (
                <p className="text-xl text-candy-yellow animate-candy-bounce font-bold">🏁 RACE IN PROGRESS!</p>
              )}
            </div>

            <div className="text-right">
              <div className="text-sm text-candy-black mb-2 opacity-80">
                Automatic snapshot before each race
              </div>
              {currentRace && (
                <div className="text-2xl font-black text-candy-bold text-candy-hot-pink">
                  {currentRace.total_participants} TOKEN HOLDERS RACING
                </div>
              )}
            </div>
          </div>

          {currentRace && (
            <div className="text-sm text-candy-black bg-candy-yellow/20 border-2 border-candy-yellow rounded-candy p-4 mt-6">
              <p className="font-bold text-candy-bold mb-2">ℹ️ HOW IT WORKS:</p>
              <p>All wallet addresses holding your token are automatically entered into each race. No registration needed!</p>
            </div>
          )}
        </div>

        {/* Race Track */}
        {racers.length > 0 && (
          <div className="mb-8">
            <RaceTrack
              racers={racers}
              isRacing={isRacing}
              onRaceComplete={handleRaceComplete}
            />

            {winner && (
              <div className="mt-6 p-6 bg-candy-yellow border-3 border-candy-hot-pink rounded-candy-large text-center shadow-candy-strong animate-candy-glow">
                <h3 className="text-3xl font-black text-candy-bold text-candy-black">🏆 WINNER!</h3>
                <p className="font-mono mt-3 text-lg text-candy-black font-bold">{winner}</p>
              </div>
            )}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Leaderboard */}
          <div className="candy-card p-6 shadow-candy-medium">
            <h3 className="text-2xl candy-title mb-6 flex items-center">
              <span className="mr-3 candy-icon">🏆</span> LEADERBOARD
            </h3>
            <div className="space-y-3">
              {leaderboard.map((entry, index) => (
                <div key={index} className="flex justify-between items-center p-4 bg-candy-black/10 rounded-candy-small">
                  <div className="flex items-center gap-4">
                    <span className="font-black text-2xl text-candy-hot-pink">{index + 1}</span>
                    <span className="font-mono text-sm text-candy-black font-bold">
                      {entry.wallet_address.slice(0, 4)}...{entry.wallet_address.slice(-4)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-candy-hot-pink font-black text-lg">{entry.total_wins} WINS</div>
                    <div className="text-xs text-candy-black opacity-70">{entry.win_percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Races */}
          <div className="candy-card p-6 shadow-candy-medium">
            <h3 className="text-2xl candy-title mb-6 flex items-center">
              <span className="mr-3 candy-icon">📜</span> RECENT RACES
            </h3>
            <div className="space-y-3">
              {raceHistory.map((race, index) => (
                <div key={index} className="p-4 bg-candy-black/10 rounded-candy-small">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-black text-candy-bold text-candy-hot-pink">RACE #{race.race_number}</span>
                    <span className="text-xs text-candy-black opacity-70">
                      {new Date(race.end_time).toLocaleString()}
                    </span>
                  </div>
                  {race.winner_wallet_address && (
                    <div className="text-sm mb-2">
                      <span className="text-candy-yellow font-bold">WINNER: </span>
                      <span className="font-mono text-xs text-candy-black font-bold">
                        {race.winner_wallet_address.slice(0, 4)}...{race.winner_wallet_address.slice(-4)}
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-candy-black opacity-70">
                    {race.total_participants} participants
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Navigation */}
      <CandyNavigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
