'use client';

import { useState } from 'react';
import RaceTrack from '@/components/RaceTrack';
import { SpermRacer } from '@/lib/types';

export default function TestRacePage() {
  const [isRacing, setIsRacing] = useState(false);
  const [numRacers, setNumRacers] = useState(5);
  const [racers, setRacers] = useState<SpermRacer[]>([]);
  const [winner, setWinner] = useState<string | null>(null);

  const startTestRace = () => {
    // Generate fake SpermRacer objects
    const fakeRacers: SpermRacer[] = Array.from({ length: numRacers }, (_, i) => ({
      id: `racer-${i}`,
      walletAddress: `Test${i + 1}${Math.random().toString(36).substring(2, 9)}`,
      color: getRandomColor(),
      x: 0,
      y: 50 + (i * 60),
      speed: 0,
      progress: 0,
      finished: false,
      lane: i
    }));

    setRacers(fakeRacers);
    setIsRacing(true);
    setWinner(null);
  };

  const handleRaceComplete = (winnerAddress: string) => {
    console.log('Race completed! Winner:', winnerAddress);
    setIsRacing(false);
    setWinner(winnerAddress);
    alert(`🏆 Winner: ${winnerAddress}`);
  };

  const getRandomColor = () => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
      '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
      '#FF8FAB', '#6C5CE7', '#00B894', '#FDCB6E', '#E17055'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <div className="min-h-screen bg-candy-gradient">
      <div className="max-w-7xl mx-auto p-8">
        <h1 className="text-5xl font-black text-center mb-2 text-candy-bold text-candy-black text-candy-glow">
          🏁 TEST RACE MODE 🏁
        </h1>
        <p className="text-center text-candy-black mb-8 text-lg font-bold">
          Test the sperm race animation without needing a database!
        </p>

        {!isRacing ? (
          <div className="candy-card p-8 mb-8 shadow-candy-medium">
            <h2 className="text-2xl candy-title mb-6">START A TEST RACE</h2>
            
            <div className="mb-6">
              <label className="block text-lg mb-2 text-candy-black font-bold">
                Number of Racers: <span className="text-candy-hot-pink">{numRacers}</span>
              </label>
              <input
                type="range"
                min="2"
                max="20"
                value={numRacers}
                onChange={(e) => setNumRacers(parseInt(e.target.value))}
                className="w-full h-2 bg-candy-black/20 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-sm text-candy-black mt-1 font-bold">
                <span>2</span>
                <span>20</span>
              </div>
            </div>

            <button
              onClick={startTestRace}
              className="w-full candy-button text-xl py-4 px-8"
            >
              🚀 START TEST RACE!
            </button>

            <div className="mt-8 p-4 bg-candy-yellow/20 rounded-candy border-2 border-candy-yellow">
              <h3 className="font-bold mb-2 text-candy-bold text-candy-black">ℹ️ ABOUT TEST MODE</h3>
              <ul className="text-sm space-y-1 text-candy-black font-bold">
                <li>• Generates fake wallet addresses</li>
                <li>• Runs the actual race simulation</li>
                <li>• Shows live animation</li>
                <li>• No database needed</li>
                <li>• Perfect for testing and demos!</li>
              </ul>
            </div>
          </div>
        ) : null}

        {racers.length > 0 ? (
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold mb-4">🏁 Test Race</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Participants:</span>
                  <span className="ml-2 font-bold">{racers.length}</span>
                </div>
                <div>
                  <span className="text-gray-400">Status:</span>
                  <span className="ml-2 font-bold text-green-400">
                    {isRacing ? 'RACING!' : winner ? 'COMPLETE!' : 'READY'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <RaceTrack
                racers={racers}
                isRacing={isRacing}
                onRaceComplete={handleRaceComplete}
              />
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <h3 className="text-xl font-bold mb-4">Participants</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {racers.map((racer, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-white/5 rounded-lg p-3"
                  >
                    <div
                      className="w-8 h-8 rounded-full"
                      style={{ backgroundColor: racer.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-mono truncate">
                        {racer.walletAddress}
                      </div>
                      <div className="text-xs text-gray-400">
                        Lane {racer.lane}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {winner && !isRacing ? (
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md rounded-2xl p-8 border border-yellow-400/30 text-center">
                <h2 className="text-3xl font-bold mb-4">🏆 Race Complete! 🎉</h2>
                <p className="text-xl mb-6">Winner: <span className="font-mono text-yellow-400">{winner}</span></p>
                <button
                  onClick={() => {
                    setRacers([]);
                    setIsRacing(false);
                    setWinner(null);
                  }}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105"
                >
                  Start Another Race
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 text-center">
          <a
            href="/"
            className="text-blue-400 hover:text-blue-300 underline"
          >
            ← Back to Main Page
          </a>
        </div>
      </div>
    </div>
  );
}

