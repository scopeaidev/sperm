'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import TopBar from '@/components/TopBar';
import Card from '@/components/Card';
import HUD from '@/components/HUD';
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
    <div className="min-h-screen">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 p-4">
        <TopBar
          title="🏁 3D Sperm Race"
          subtitle="Watch colorful sperm race through lanes at high speed!"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {gameState === 'setup' ? (
          <Card
            title="🎮 Start Your Race"
            background="active"
            className="text-center mb-8"
          >
            <div className="flex flex-col gap-8">
              <div>
                <label className="ds-label text-white/90 mb-4 block">
                  Number of Racers: <span className="text-cyan font-bold">{numRacers}</span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="1000"
                  step="10"
                  value={numRacers}
                  onChange={(e) => setNumRacers(parseInt(e.target.value))}
                  className="ds-focus-ring w-full h-3 bg-white/20 rounded-xl appearance-none cursor-pointer outline-none"
                />
                <div className="flex justify-between text-sm text-white/60 mt-2">
                  <span>10</span>
                  <span>1000</span>
                </div>
              </div>

              <button 
                onClick={startTestRace}
                className="ds-pill ds-elevation-high ds-hover-lift ds-active-scale ds-focus-ring w-full bg-gradient-to-r from-green-500 to-green-700 text-white font-bold py-6 px-8 text-2xl border-none cursor-pointer transition-all"
              >
                🚀 START 3D RACE!
              </button>

              <Card
                title="🏁 Race Features"
                background="inactive"
                className="text-left"
              >
                <ul className="flex flex-col gap-3 text-white/80 p-0 m-0 list-none">
                  <li className="flex items-center gap-3">
                    <span>🎥</span>
                    <span><strong>Dynamic Camera</strong> - Follows the race action left to right</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span>🌊</span>
                    <span><strong>Realistic Swimming</strong> - Wavy tail motion at high speed</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span>⚫</span>
                    <span><strong>Black Grunge Background</strong> - Dramatic racing environment</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span>⚪</span>
                    <span><strong>White Lane Rails</strong> - Clear track boundaries</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span>🎨</span>
                    <span><strong>Colorful Sperm</strong> - Each racer has unique vibrant color</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <span>⚡</span>
                    <span><strong>Fast-Paced Action</strong> - High-speed racing across long track</span>
                  </li>
                </ul>
              </Card>
            </div>
          </Card>
        ) : null}

        {gameState === 'racing' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Card
              title="🏁 Race in Progress"
              background="active"
            >
              <HUD
                items={[
                  {
                    type: 'badge',
                    label: 'Racers',
                    value: racers.length,
                  },
                  {
                    type: 'coin',
                    label: 'Status',
                    value: '🏃 RACING!',
                  },
                ]}
                style={{ justifyContent: 'center' }}
              />
            </Card>

            <Card
              title="3D Race Track"
              background="inactive"
              style={{ padding: '16px' }}
            >
              <RaceTrack
                racers={racers}
                isRacing={true}
                onRaceComplete={handleRaceComplete}
              />
            </Card>

            <Card
              title="🏃 Racers"
              background="inactive"
            >
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '12px' }}>
                {racers.map((racer, i) => (
                  <div 
                    key={i} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '12px', 
                      padding: '12px', 
                      background: 'rgba(255, 255, 255, 0.1)', 
                      borderRadius: '12px' 
                    }}
                  >
                    <div 
                      style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        backgroundColor: racer.color,
                        boxShadow: `0 0 20px ${racer.color}`
                      }} 
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '14px', fontFamily: 'monospace', fontWeight: 'bold', color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {racer.walletAddress}
                      </div>
                      <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)' }}>
                        Lane {racer.lane + 1} • {racer.progress.toFixed(1)}%
                      </div>
                    </div>
                    {racer.finished && (
                      <div style={{ color: '#4caf50', fontSize: '24px' }}>✓</div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {gameState === 'complete' && winner && (
          <Card
            title="🏆 RACE COMPLETE! 🎉"
            background="active"
            className="text-center"
            style={{ marginBottom: '32px' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <p className="ds-heading" style={{ color: '#ffc107', margin: 0 }}>
                Winner: <span style={{ fontFamily: 'monospace' }}>{winner}</span>
              </p>
              <button
                onClick={resetGame}
                className="ds-pill ds-elevation-high ds-hover-lift ds-active-scale ds-focus-ring"
                style={{
                  background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '16px 48px',
                  fontSize: '20px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                🔄 Start Another Race
              </button>
            </div>
          </Card>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '32px' }}>
          <a 
            href="/test-race" 
            className="ds-label"
            style={{ color: '#42C6F0', textDecoration: 'underline' }}
          >
            ← 2D Race (Simple)
          </a>
          <a 
            href="/" 
            className="ds-label"
            style={{ color: '#42C6F0', textDecoration: 'underline' }}
          >
            ← Back to Main Page
          </a>
        </div>

        <Card
          title="💡 Tips"
          background="inactive"
          className="text-center"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', color: 'rgba(255, 255, 255, 0.8)' }}>
            <p><strong>Camera:</strong> Automatically follows the leading racer!</p>
            <p><strong>Controls:</strong> Use your mouse to rotate the view while racing</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

