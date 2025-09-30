'use client';

import { useRef, useEffect, useState } from 'react';
import { SpermRacer } from '@/lib/types';
import { updateRacerPosition } from '@/lib/raceEngine';

interface MicroscopeRaceTrackProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (winner: string) => void;
}

export default function MicroscopeRaceTrack({ racers, isRacing, onRaceComplete }: MicroscopeRaceTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentRacers, setCurrentRacers] = useState<SpermRacer[]>(racers);
  const lastTimeRef = useRef<number>(Date.now());
  const cameraXRef = useRef<number>(0);
  const animationFrameRef = useRef<number>();

  // Track dimensions
  const TRACK_LENGTH = 5000; // Very long track
  const LANE_HEIGHT = 80;
  const VIEWPORT_WIDTH = 1400;
  const VIEWPORT_HEIGHT = 800;

  useEffect(() => {
    setCurrentRacers(racers);
    cameraXRef.current = 0;
  }, [racers]);

  // Update race physics
  useEffect(() => {
    if (!isRacing) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const deltaTime = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setCurrentRacers((prev) => {
        const updated = prev.map((racer) => updateRacerPosition(racer, deltaTime * 2)); // 2x speed

        const allFinished = updated.every((r) => r.finished);
        if (allFinished && onRaceComplete) {
          const winner = updated.reduce((p, c) => (c.progress > p.progress ? c : p));
          setTimeout(() => onRaceComplete(winner.walletAddress), 100);
        }

        return updated;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [isRacing, onRaceComplete]);

  // Drawing function
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = '#e8f4f8'; // Light blue microscope background
      ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

      // Calculate camera position (follow the leader)
      if (currentRacers.length > 0) {
        const leader = currentRacers.reduce((prev, current) =>
          current.progress > prev.progress ? current : prev
        );
        const leaderX = (leader.progress / 100) * TRACK_LENGTH;
        const targetCameraX = leaderX - VIEWPORT_WIDTH / 3;
        cameraXRef.current += (targetCameraX - cameraXRef.current) * 0.05; // Smooth camera
      }

      // Draw microscope effects
      drawMicroscopeBackground(ctx);

      // Draw lane dividers
      drawLanes(ctx);

      // Draw floating particles (debris in fluid)
      drawFloatingParticles(ctx);

      // Draw finish line
      drawFinishLine(ctx);

      // Draw sperm
      currentRacers.forEach((racer) => {
        drawSperm(ctx, racer);
      });

      // Draw microscope overlay
      drawMicroscopeOverlay(ctx);

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentRacers]);

  const drawMicroscopeBackground = (ctx: CanvasRenderingContext2D) => {
    // Black grunge background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    // Add grunge texture/noise
    for (let i = 0; i < 200; i++) {
      const x = Math.random() * VIEWPORT_WIDTH;
      const y = Math.random() * VIEWPORT_HEIGHT;
      const size = Math.random() * 3;
      const opacity = Math.random() * 0.15;

      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.fillRect(x, y, size, size);
    }

    // Add some darker spots for grunge effect
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * VIEWPORT_WIDTH;
      const y = Math.random() * VIEWPORT_HEIGHT;
      const radius = Math.random() * 50 + 20;

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0.3)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawLanes = (ctx: CanvasRenderingContext2D) => {
    const numLanes = Math.max(currentRacers.length, 8);
    const startY = (VIEWPORT_HEIGHT - numLanes * LANE_HEIGHT) / 2;

    // Draw white lane rails (top and bottom of each lane)
    for (let i = 0; i <= numLanes; i++) {
      const y = startY + i * LANE_HEIGHT;

      // White rail lines - thick and solid
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 5;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEWPORT_WIDTH, y);
      ctx.stroke();

      // Reset shadow
      ctx.shadowBlur = 0;
    }

    // Draw lane numbers/labels
    for (let i = 0; i < numLanes; i++) {
      const y = startY + i * LANE_HEIGHT + LANE_HEIGHT / 2;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = 'bold 16px Arial';
      ctx.fillText(`${i + 1}`, 20, y + 5);
    }
  };

  const drawFloatingParticles = (ctx: CanvasRenderingContext2D) => {
    // Minimal particles - just a few white dots floating
    const time = Date.now() / 1000;

    for (let i = 0; i < 15; i++) {
      const x = ((i * 300 + time * 15) % TRACK_LENGTH - cameraXRef.current) % VIEWPORT_WIDTH;
      const y = (i * 53) % VIEWPORT_HEIGHT;
      const size = 1 + (i % 2);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawFinishLine = (ctx: CanvasRenderingContext2D) => {
    const finishX = TRACK_LENGTH - cameraXRef.current;

    if (finishX > -50 && finishX < VIEWPORT_WIDTH + 50) {
      const numLanes = Math.max(currentRacers.length, 8);
      const startY = (VIEWPORT_HEIGHT - numLanes * LANE_HEIGHT) / 2;
      const endY = startY + numLanes * LANE_HEIGHT;

      // White finish line
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 10;

      ctx.beginPath();
      ctx.moveTo(finishX, startY);
      ctx.lineTo(finishX, endY);
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Finish text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px Arial';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 5;
      ctx.fillText('FINISH', finishX - 35, startY - 15);
      ctx.shadowBlur = 0;
    }
  };

  const drawSperm = (ctx: CanvasRenderingContext2D, racer: SpermRacer) => {
    const numLanes = Math.max(currentRacers.length, 8);
    const startY = (VIEWPORT_HEIGHT - numLanes * LANE_HEIGHT) / 2;

    const x = (racer.progress / 100) * TRACK_LENGTH - cameraXRef.current;
    const y = startY + racer.lane * LANE_HEIGHT + LANE_HEIGHT / 2;

    // Only draw if in viewport
    if (x < -100 || x > VIEWPORT_WIDTH + 100) return;

    const time = Date.now() / 1000;

    // Swimming motion parameters - faster and more dynamic
    const swimSpeed = 10;
    const swimAmplitude = 6;
    const swimOffset = Math.sin(time * swimSpeed + racer.lane) * swimAmplitude;

    ctx.save();
    ctx.translate(x, y + swimOffset);

    // Add glow effect to sperm
    ctx.shadowColor = racer.color;
    ctx.shadowBlur = 15;

    // Draw tail (wavy line) - more vibrant
    const tailLength = 70;
    const tailSegments = 20;

    ctx.strokeStyle = racer.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    for (let i = 0; i < tailSegments; i++) {
      const t = i / tailSegments;
      const tailX = -t * tailLength;
      const wave1 = Math.sin(time * swimSpeed - t * 12 + racer.lane) * 15;
      const wave2 = Math.cos(time * swimSpeed * 1.3 - t * 10 + racer.lane) * 8;
      const tailY = wave1 + wave2 * (1 - t);

      if (i === 0) {
        ctx.moveTo(tailX, tailY);
      } else {
        ctx.lineTo(tailX, tailY);
      }
    }

    ctx.stroke();

    // Draw head (oval shape) - bigger and more visible
    ctx.fillStyle = racer.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Add shine to head
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-3, -2, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Midpiece (connecting section)
    ctx.fillStyle = racer.color;
    ctx.fillRect(-10, -3, 10, 6);

    ctx.restore();

    // Draw progress indicator - white text on black background
    if (racer.progress > 0 && racer.progress < 100) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = 'bold 11px monospace';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 3;
      ctx.fillText(`${racer.progress.toFixed(0)}%`, x + 20, y - 25);
      ctx.shadowBlur = 0;
    }
  };

  const drawMicroscopeOverlay = (ctx: CanvasRenderingContext2D) => {
    // Minimal overlay - just essential info in white

    // Top left info
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText(`SPERM RACE`, 30, 40);

    ctx.font = '14px Arial';
    ctx.fillText(`Racers: ${currentRacers.length}`, 30, 65);

    ctx.shadowBlur = 0;

    // Top right - recording indicator
    if (isRacing) {
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(VIEWPORT_WIDTH - 100, 35, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = 'bold 14px Arial';
      ctx.fillText('LIVE', VIEWPORT_WIDTH - 80, 40);
    }
  };

  return (
    <div className="relative w-full">
      <canvas
        ref={canvasRef}
        width={VIEWPORT_WIDTH}
        height={VIEWPORT_HEIGHT}
        className="w-full border-4 border-gray-900 rounded-lg shadow-2xl bg-black"
        style={{ imageRendering: 'auto' }}
      />
    </div>
  );
}

