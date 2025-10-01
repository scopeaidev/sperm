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
    <div className="min-h-screen bg-candy-gradient">
      <div className="max-w-7xl mx-auto p-8">
        <h1 className="text-6xl font-black text-center mb-2 text-candy-bold text-candy-black text-candy-glow candy-rainbow">
          🏁 SPERM RACE 🏁
        </h1>
        <p className="text-center text-candy-black mb-8 text-xl font-bold">
          Watch colorful sperm race through lanes at high speed!
        </p>

        {gameState === 'setup' ? (
          <div className="space-y-6">
            {/* Race Setup Card */}
            <div className="candy-card-premium p-8 shadow-candy-strong animate-candy-glow">
              <h2 className="text-3xl candy-title mb-6">🎮 START YOUR RACE</h2>
              
              <div className="mb-8">
                <label className="block text-xl mb-3 text-candy-black font-bold">
                  Number of Racers: <span className="text-candy-hot-pink font-black">{numRacers}</span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="1000"
                  step="10"
                  value={numRacers}
                  onChange={(e) => setNumRacers(parseInt(e.target.value))}
                  className="w-full h-3 bg-candy-black/20 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-sm text-candy-black mt-2 font-bold">
                  <span>10</span>
                  <span>1000</span>
                </div>
              </div>

              <button
                onClick={startTestRace}
                className="w-full candy-button text-2xl py-6 px-8"
              >
                🚀 START 3D RACE!
              </button>
            </div>

            {/* Race Features Card */}
            <div className="candy-card-yellow p-6 shadow-candy-medium">
              <h3 className="font-bold mb-4 text-2xl text-candy-bold text-candy-black">🏁 RACE FEATURES</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🎥</span>
                    <div>
                      <div className="font-black text-candy-black">Dynamic Camera</div>
                      <div className="text-sm text-candy-black font-bold">Follows race action</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🌊</span>
                    <div>
                      <div className="font-black text-candy-black">Realistic Swimming</div>
                      <div className="text-sm text-candy-black font-bold">Wavy tail motion</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚫</span>
                    <div>
                      <div className="font-black text-candy-black">Black Grunge Background</div>
                      <div className="text-sm text-candy-black font-bold">Dramatic environment</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚪</span>
                    <div>
                      <div className="font-black text-candy-black">White Lane Rails</div>
                      <div className="text-sm text-candy-black font-bold">Clear boundaries</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🎨</span>
                    <div>
                      <div className="font-black text-candy-black">Colorful Sperm</div>
                      <div className="text-sm text-candy-black font-bold">Unique vibrant colors</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚡</span>
                    <div>
                      <div className="font-black text-candy-black">Fast-Paced Action</div>
                      <div className="text-sm text-candy-black font-bold">High-speed racing</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {gameState === 'racing' && (
          <div className="space-y-6">
            {/* Race Track - Main Content */}
            <div className="w-full bg-candy-black rounded-candy-large overflow-hidden shadow-candy-strong border-3 border-candy-hot-pink animate-candy-glow p-4">
              <RaceTrack
                racers={racers}
                isRacing={true}
                onRaceComplete={handleRaceComplete}
              />
            </div>

            {/* Race Dashboard */}
            <div className="candy-card-premium p-6 shadow-candy-strong">
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Race Status */}
                <div className="flex-1">
                  <h2 className="text-3xl candy-title mb-4">🏁 RACE IN PROGRESS</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-candy-black/10 rounded-candy-small">
                      <div className="text-2xl font-black text-candy-hot-pink">{racers.length}</div>
                      <div className="text-sm font-bold text-candy-black">RACERS</div>
                    </div>
                    <div className="text-center p-4 bg-candy-black/10 rounded-candy-small">
                      <div className="text-2xl font-black text-candy-yellow animate-candy-bounce">🏃</div>
                      <div className="text-sm font-bold text-candy-black">RACING</div>
                    </div>
                    <div className="text-center p-4 bg-candy-black/10 rounded-candy-small">
                      <div className="text-2xl font-black text-candy-cyan">{racers.filter(r => r.finished).length}</div>
                      <div className="text-sm font-bold text-candy-black">FINISHED</div>
                    </div>
                    <div className="text-center p-4 bg-candy-black/10 rounded-candy-small">
                      <div className="text-2xl font-black text-candy-hot-pink">
                        {racers.length > 0 ? Math.max(...racers.map(r => r.progress)).toFixed(1) : 0}%
                      </div>
                      <div className="text-sm font-bold text-candy-black">LEAD</div>
                    </div>
                  </div>
                </div>

                {/* Top 5 Racers */}
                <div className="flex-1">
                  <h3 className="text-2xl candy-title mb-4">🏆 LEADERBOARD</h3>
                  <div className="space-y-2">
                    {racers
                      .sort((a, b) => b.progress - a.progress)
                      .slice(0, 5)
                      .map((racer, i) => (
                        <div
                          key={racer.id}
                          className="flex items-center gap-3 p-3 bg-candy-black/5 rounded-candy-small hover:bg-candy-black/10 transition-all duration-300"
                        >
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-black text-candy-black bg-candy-yellow">
                            {i + 1}
                          </div>
                          <div
                            className="w-6 h-6 rounded-full shadow-candy-medium"
                            style={{ 
                              backgroundColor: racer.color,
                              boxShadow: `0 0 10px ${racer.color}`
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-mono truncate font-black text-candy-black">
                              {racer.walletAddress}
                            </div>
                            <div className="text-xs text-candy-black font-bold">
                              {racer.progress.toFixed(1)}% • Lane {racer.lane + 1}
                            </div>
                          </div>
                          {racer.finished && (
                            <div className="text-candy-yellow text-lg font-black">🏆</div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState === 'complete' && winner && (
          <div className="candy-card-premium p-8 shadow-candy-strong animate-candy-glow text-center">
            <h2 className="text-5xl font-bold mb-4 text-candy-black">🏆 RACE COMPLETE! 🎉</h2>
            <p className="text-2xl mb-6 text-candy-black">
              Winner: <span className="font-mono text-candy-black font-bold">{winner}</span>
            </p>
            <button
              onClick={resetGame}
              className="candy-button text-xl py-4 px-12"
            >
              🔄 Start Another Race
            </button>
          </div>
        )}

        {/* Navigation & Tips */}
        <div className="candy-card-cyan p-6 shadow-candy-medium">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            {/* Navigation */}
            <div className="flex gap-4">
              <a
                href="/test-race"
                className="candy-button-secondary px-6 py-3 hover:shadow-candy-medium transition-all duration-300"
              >
                ← 2D Race (Simple)
              </a>
              <a
                href="/"
                className="candy-button-secondary px-6 py-3 hover:shadow-candy-medium transition-all duration-300"
              >
                ← Back to Main Page
              </a>
            </div>
            
            {/* Tips */}
            <div className="text-center md:text-right">
              <p className="text-candy-black font-bold">💡 <strong>Tip:</strong> The camera automatically follows the leading racer!</p>
              <p className="text-sm text-candy-black font-bold">Use your mouse to rotate the view while racing</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

