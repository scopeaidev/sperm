'use client';

import { useState, useEffect } from 'react';
import RaceTrack from '@/components/RaceTrack';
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
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
            🏁 Sperm Race Game
          </h1>
          <div className="text-sm text-gray-400">
            Auto-racing all token holders every 30 minutes
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Race Info Section */}
        <div className="mb-8 bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {currentRace ? `Race #${currentRace.race_number}` : 'No Active Race'}
              </h2>
              {currentRace && currentRace.status === 'scheduled' && (
                <p className="text-lg text-gray-300">
                  Next race in: <span className="font-mono text-green-400">{timeUntilRace}</span>
                </p>
              )}
              {currentRace && currentRace.status === 'in_progress' && (
                <p className="text-lg text-yellow-400 animate-pulse">🏁 Race in Progress!</p>
              )}
            </div>

            <div className="text-right">
              <div className="text-sm text-gray-400 mb-2">
                Automatic snapshot before each race
              </div>
              {currentRace && (
                <div className="text-lg font-bold text-purple-400">
                  {currentRace.total_participants} Token Holders Racing
                </div>
              )}
            </div>
          </div>

          {currentRace && (
            <div className="text-sm text-gray-400 bg-blue-500/10 border border-blue-500/30 rounded p-3 mt-4">
              <p className="font-semibold text-blue-300 mb-1">ℹ️ How it works:</p>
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
              <div className="mt-4 p-4 bg-yellow-500/20 border-2 border-yellow-500 rounded-lg text-center">
                <h3 className="text-2xl font-bold text-yellow-400">🏆 Winner!</h3>
                <p className="font-mono mt-2">{winner}</p>
              </div>
            )}
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Leaderboard */}
          <div className="bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <span className="mr-2">🏆</span> Leaderboard
            </h3>
            <div className="space-y-2">
              {leaderboard.map((entry, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-700/50 rounded">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-lg">{index + 1}</span>
                    <span className="font-mono text-sm">
                      {entry.wallet_address.slice(0, 4)}...{entry.wallet_address.slice(-4)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-bold">{entry.total_wins} wins</div>
                    <div className="text-xs text-gray-400">{entry.win_percentage}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Races */}
          <div className="bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <span className="mr-2">📜</span> Recent Races
            </h3>
            <div className="space-y-2">
              {raceHistory.map((race, index) => (
                <div key={index} className="p-3 bg-gray-700/50 rounded">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold">Race #{race.race_number}</span>
                    <span className="text-xs text-gray-400">
                      {new Date(race.end_time).toLocaleString()}
                    </span>
                  </div>
                  {race.winner_wallet_address && (
                    <div className="text-sm">
                      <span className="text-yellow-400">Winner: </span>
                      <span className="font-mono text-xs">
                        {race.winner_wallet_address.slice(0, 4)}...{race.winner_wallet_address.slice(-4)}
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">
                    {race.total_participants} participants
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
