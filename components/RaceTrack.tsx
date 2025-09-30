'use client';

import { useEffect, useRef, useState } from 'react';
import { SpermRacer } from '@/lib/types';
import { updateRacerPosition } from '@/lib/raceEngine';

interface RaceTrackProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (winner: string) => void;
}

export default function RaceTrack({ racers, isRacing, onRaceComplete }: RaceTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentRacers, setCurrentRacers] = useState<SpermRacer[]>(racers);
  const animationFrameRef = useRef<number>();
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    setCurrentRacers(racers);
  }, [racers]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      if (!isRacing) return;

      const now = Date.now();
      const deltaTime = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      // Update racer positions
      const updatedRacers = currentRacers.map(racer => 
        updateRacerPosition(racer, deltaTime)
      );

      setCurrentRacers(updatedRacers);

      // Check if race is complete
      const allFinished = updatedRacers.every(r => r.finished);
      if (allFinished && onRaceComplete) {
        const winner = updatedRacers.reduce((prev, current) => 
          (current.progress > prev.progress) ? current : prev
        );
        onRaceComplete(winner.walletAddress);
        return;
      }

      // Draw the race
      drawRace(ctx, canvas, updatedRacers);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    if (isRacing) {
      lastTimeRef.current = Date.now();
      animationFrameRef.current = requestAnimationFrame(animate);
    } else {
      drawRace(ctx, canvas, currentRacers);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRacing, currentRacers, onRaceComplete]);

  const drawRace = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, racers: SpermRacer[]) => {
    const time = Date.now() / 1000;

    // Clear with gradient background
    const bgGradient = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, 0, canvas.width / 2, canvas.height / 2, canvas.width);
    bgGradient.addColorStop(0, '#1a0033');
    bgGradient.addColorStop(0.5, '#0d001a');
    bgGradient.addColorStop(1, '#000000');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw animated stars in background
    for (let i = 0; i < 50; i++) {
      const x = (i * 123.456) % canvas.width;
      const y = (i * 789.012) % canvas.height;
      const twinkle = Math.sin(time * 2 + i) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.8})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + twinkle, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw 3D perspective race track
    const trackCenterY = canvas.height / 2;
    const trackWidth = 400;
    const perspectiveDepth = 0.6;

    // Draw track with perspective (getting narrower towards finish)
    for (let i = 0; i < 10; i++) {
      const progress = i / 10;
      const nextProgress = (i + 1) / 10;

      const scale = 1 - progress * perspectiveDepth;
      const nextScale = 1 - nextProgress * perspectiveDepth;

      const x1 = 50 + progress * (canvas.width - 150);
      const x2 = 50 + nextProgress * (canvas.width - 150);

      const y1Top = trackCenterY - (trackWidth / 2) * scale;
      const y1Bottom = trackCenterY + (trackWidth / 2) * scale;
      const y2Top = trackCenterY - (trackWidth / 2) * nextScale;
      const y2Bottom = trackCenterY + (trackWidth / 2) * nextScale;

      // Alternating track colors for depth
      ctx.fillStyle = i % 2 === 0 ? '#1a1a3e' : '#252550';
      ctx.beginPath();
      ctx.moveTo(x1, y1Top);
      ctx.lineTo(x2, y2Top);
      ctx.lineTo(x2, y2Bottom);
      ctx.lineTo(x1, y1Bottom);
      ctx.closePath();
      ctx.fill();

      // Track borders
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1Top);
      ctx.lineTo(x2, y2Top);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x1, y1Bottom);
      ctx.lineTo(x2, y2Bottom);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Draw lane dividers with perspective
    const numLanes = Math.max(racers.length, 5);
    for (let lane = 1; lane < numLanes; lane++) {
      const laneRatio = lane / numLanes;

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.2;
      ctx.setLineDash([10, 10]);

      ctx.beginPath();
      for (let progress = 0; progress <= 1; progress += 0.1) {
        const scale = 1 - progress * perspectiveDepth;
        const x = 50 + progress * (canvas.width - 150);
        const laneOffset = (laneRatio - 0.5) * trackWidth * scale;
        const y = trackCenterY + laneOffset;

        if (progress === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // Draw finish line with glow effect
    const finishX = canvas.width - 100;
    const finishScale = 1 - perspectiveDepth;
    const finishTopY = trackCenterY - (trackWidth / 2) * finishScale;
    const finishBottomY = trackCenterY + (trackWidth / 2) * finishScale;

    // Glow effect
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 20;
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 6;
    ctx.setLineDash([15, 15]);
    ctx.beginPath();
    ctx.moveTo(finishX, finishTopY);
    ctx.lineTo(finishX, finishBottomY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Draw "FINISH" text with glow
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 15;
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('FINISH', finishX, finishTopY - 20);
    ctx.shadowBlur = 0;

    // Draw racers (sperm) with 3D perspective
    racers.forEach((racer, index) => {
      const laneRatio = (index + 0.5) / numLanes;
      const progress = racer.progress / 100;

      // Calculate 3D position
      const scale = 1 - progress * perspectiveDepth;
      const x = 50 + progress * (canvas.width - 150);
      const laneOffset = (laneRatio - 0.5) * trackWidth * scale;
      const y = trackCenterY + laneOffset;

      // Size based on depth (closer = bigger)
      const size = 12 * (1 + progress * 0.5);

      // Draw shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x, y + size * 0.8, size * 0.8, size * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw sperm tail with wave animation
      const tailLength = size * 4;
      const tailSegments = 8;
      ctx.strokeStyle = racer.color;
      ctx.lineWidth = size * 0.3;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.8;

      ctx.beginPath();
      for (let i = 0; i <= tailSegments; i++) {
        const t = i / tailSegments;
        const tailX = x - t * tailLength;
        const wave = Math.sin(time * 5 + i * 0.5 + index) * size * 0.5;
        const tailY = y + wave * (1 - t);

        if (i === 0) {
          ctx.moveTo(tailX, tailY);
        } else {
          ctx.lineTo(tailX, tailY);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Draw sperm head with glow
      ctx.shadowColor = racer.color;
      ctx.shadowBlur = size;
      ctx.fillStyle = racer.color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();

      // Inner highlight
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath();
      ctx.arc(x - size * 0.2, y - size * 0.2, size * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Draw wallet address with background
      if (scale > 0.5) { // Only show text for racers not too far away
        const shortAddress = `${racer.walletAddress.slice(0, 4)}...${racer.walletAddress.slice(-4)}`;
        ctx.font = `${Math.floor(10 * scale)}px monospace`;
        const textWidth = ctx.measureText(shortAddress).width;

        // Text background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x + size + 5, y - 8, textWidth + 6, 16);

        // Text
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(shortAddress, x + size + 8, y + 4);
      }

      // Draw progress/status
      if (racer.finished) {
        ctx.shadowColor = '#00ff00';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#00ff00';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('✓', x, y - size - 15);
        ctx.shadowBlur = 0;
      } else if (scale > 0.5) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = `${Math.floor(10 * scale)}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(`${racer.progress.toFixed(0)}%`, x, y - size - 10);
      }
    });

    ctx.textAlign = 'left'; // Reset text align
  };

  return (
    <div className="w-full bg-black rounded-lg overflow-hidden shadow-2xl border-2 border-purple-500/30">
      <canvas
        ref={canvasRef}
        width={1400}
        height={700}
        className="w-full h-auto"
      />
    </div>
  );
}

