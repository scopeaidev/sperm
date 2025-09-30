'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { SpermRacer } from '@/lib/types';

// Dynamically import components
const RaceTrack = dynamic(() => import('@/components/CurvedRaceTrack'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[700px] bg-black rounded-lg flex items-center justify-center border-4 border-gray-900">
      <div className="text-white text-xl animate-pulse">🏁 Loading Race Track...</div>
    </div>
  ),
});

export default function TestRace3DPage() {
  const [gameState, setGameState] = useState<'setup' | 'racing' | 'complete'>('setup');
  const [numRacers, setNumRacers] = useState(100);
  const [racers, setRacers] = useState<SpermRacer[]>([]);
  const [winner, setWinner] = useState<string | null>(null);

  const startTestRace = () => {
    // Generate fake SpermRacer objects
    const fakeRacers: SpermRacer[] = Array.from({ length: numRacers }, (_, i) => ({
      id: `racer-${i}`,
      walletAddress: `Sperm${i + 1}`,
      color: getRandomColor(),
      x: 0,
      y: 50 + (i * 60),
      speed: 0,
      progress: 0,
      finished: false,
      lane: i
    }));

    setRacers(fakeRacers);
    setGameState('racing');
    setWinner(null);
  };

  const handleRaceComplete = (results: SpermRacer[]) => {
    console.log('Race completed! Results:', results);
    setWinner(results[0].walletAddress);
    setGameState('complete');
  };

  const resetGame = () => {
    setGameState('setup');
    setRacers([]);
    setWinner(null);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-6xl font-bold text-center mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
          🏁 SPERM RACE 🏁
        </h1>
        <p className="text-center text-gray-400 mb-8 text-xl">
          Watch colorful sperm race through lanes at high speed!
        </p>

        {gameState === 'setup' ? (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 mb-8 border border-white/20">
            <h2 className="text-3xl font-bold mb-6">🎮 Start Your Race</h2>
            
            <div className="mb-8">
              <label className="block text-xl mb-3">
                Number of Racers: <span className="text-cyan-400 font-bold">{numRacers}</span>
              </label>
              <input
                type="range"
                min="10"
                max="1000"
                step="10"
                value={numRacers}
                onChange={(e) => setNumRacers(parseInt(e.target.value))}
                className="w-full h-3 bg-white/20 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-sm text-gray-400 mt-2">
                <span>10</span>
                <span>1000</span>
              </div>
            </div>

            <button
              onClick={startTestRace}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-6 px-8 rounded-xl text-2xl transition-all transform hover:scale-105 shadow-2xl"
            >
              🚀 START 3D RACE!
            </button>

            <div className="mt-8 p-6 bg-gradient-to-r from-gray-800/50 to-gray-700/50 rounded-lg border border-gray-600/30">
              <h3 className="font-bold mb-3 text-xl">🏁 Race Features:</h3>
              <ul className="space-y-2 text-gray-300">
                <li>🎥 <strong>Dynamic Camera</strong> - Follows the race action left to right</li>
                <li>🌊 <strong>Realistic Swimming</strong> - Wavy tail motion at high speed</li>
                <li>⚫ <strong>Black Grunge Background</strong> - Dramatic racing environment</li>
                <li>⚪ <strong>White Lane Rails</strong> - Clear track boundaries</li>
                <li>🎨 <strong>Colorful Sperm</strong> - Each racer has unique vibrant color</li>
                <li>⚡ <strong>Fast-Paced Action</strong> - High-speed racing across long track</li>
              </ul>
            </div>
          </div>
        ) : null}

        {gameState === 'racing' && (
          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-3xl font-bold mb-2">🏁 Race in Progress</h2>
                  <div className="flex gap-6 text-lg">
                    <div>
                      <span className="text-gray-400">Racers:</span>
                      <span className="ml-2 font-bold text-cyan-400">{racers.length}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Status:</span>
                      <span className="ml-2 font-bold text-green-400">🏃 RACING!</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Race Track */}
            <div className="bg-black/50 backdrop-blur-md rounded-2xl p-4 border border-gray-700/50">
              <RaceTrack
                racers={racers}
                isRacing={true}
                onRaceComplete={handleRaceComplete}
              />
            </div>

            {/* Racer List */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <h3 className="text-2xl font-bold mb-4">🏃 Racers</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {racers.map((racer, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10"
                  >
                    <div
                      className="w-10 h-10 rounded-full shadow-lg"
                      style={{ 
                        backgroundColor: racer.color,
                        boxShadow: `0 0 20px ${racer.color}`
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-mono truncate font-bold">
                        {racer.walletAddress}
                      </div>
                      <div className="text-xs text-gray-400">
                        Lane {racer.lane + 1} • {racer.progress.toFixed(1)}%
                      </div>
                    </div>
                    {racer.finished && (
                      <div className="text-green-400 text-2xl">✓</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {gameState === 'complete' && winner && (
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md rounded-2xl p-8 border-2 border-yellow-400/50 text-center">
            <h2 className="text-5xl font-bold mb-4">🏆 RACE COMPLETE! 🎉</h2>
            <p className="text-2xl mb-6">
              Winner: <span className="font-mono text-yellow-400 font-bold">{winner}</span>
            </p>
            <button
              onClick={resetGame}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-12 rounded-xl text-xl transition-all transform hover:scale-105 shadow-xl"
            >
              🔄 Start Another Race
            </button>
          </div>
        )}

        <div className="mt-8 text-center">
          <a
            href="/test-race"
            className="text-blue-400 hover:text-blue-300 underline mr-6"
          >
            ← 2D Race (Simple)
          </a>
          <a
            href="/"
            className="text-blue-400 hover:text-blue-300 underline"
          >
            ← Back to Main Page
          </a>
        </div>

        <div className="mt-8 p-6 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 text-center text-sm text-gray-400">
          <p>💡 <strong>Tip:</strong> The camera automatically follows the leading racer!</p>
          <p className="mt-2">Use your mouse to rotate the view while racing</p>
        </div>
      </div>
    </div>
  );
}

