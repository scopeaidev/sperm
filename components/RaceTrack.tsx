'use client';

import { useEffect, useState } from 'react';
import { SpermRacer } from '@/lib/types';
import { updateRacerPosition } from '@/lib/raceEngine';

interface RaceTrackProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (winner: string) => void;
}

export default function RaceTrack({ racers, isRacing, onRaceComplete }: RaceTrackProps) {
  const [currentRacers, setCurrentRacers] = useState<SpermRacer[]>(racers);

  useEffect(() => {
    setCurrentRacers(racers);
  }, [racers]);

  useEffect(() => {
    if (!isRacing) return;

    const interval = setInterval(() => {
      const updatedRacers = currentRacers.map(racer => 
        updateRacerPosition(racer, 0.016) // ~60fps
      );

      setCurrentRacers(updatedRacers);

      // Check if race is complete
      const allFinished = updatedRacers.every(r => r.finished);
      if (allFinished && onRaceComplete) {
        const winner = updatedRacers.reduce((prev, current) => 
          (current.progress > prev.progress) ? current : prev
        );
        onRaceComplete(winner.walletAddress);
        clearInterval(interval);
      }
    }, 16);

    return () => clearInterval(interval);
  }, [isRacing, currentRacers, onRaceComplete]);

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mt-4">
        {currentRacers.map((racer, index) => (
          <div 
            key={index}
            className={`flex items-center gap-3 p-3 bg-white/10 rounded-xl ${
              racer.finished ? 'border-2 border-green-400' : 'border border-white/20'
            }`}
          >
            <div 
              className="w-6 h-6 rounded-full"
              style={{ 
                backgroundColor: racer.color,
                boxShadow: `0 0 10px ${racer.color}`
              }} 
            />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-mono font-bold text-white truncate">
                {racer.walletAddress}
              </div>
              <div className={`text-xs ${
                racer.finished ? 'text-green-400 font-bold' : 'text-white/70'
              }`}>
                {Math.round(racer.progress * 100)}% {racer.finished && '✓ FINISHED!'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}