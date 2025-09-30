'use client';

import { useRef, useEffect, useState } from 'react';

interface SpermRacer {
  id: string;
  name: string;
  color: string;
  speed: number;
  lane: number;
}

interface WaitingRoomProps {
  racers: SpermRacer[];
  roundNumber: number;
  countdown: number;
  onCountdownComplete: () => void;
}

interface WaitingSpermState {
  id: string;
  name: string;
  color: string;
  angle: number; // Current angle in circle (0 to 2π)
  radius: number; // Distance from center
  angularSpeed: number; // How fast they move around circle
  tailPhase: number;
  swimPhase: number;
}

export default function WaitingRoom({ racers, roundNumber, countdown, onCountdownComplete }: WaitingRoomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spermStates, setSpermStates] = useState<WaitingSpermState[]>([]);
  const animationFrameRef = useRef<number>();

  const VIEWPORT_WIDTH = 1400;
  const VIEWPORT_HEIGHT = 800;
  const CENTER_X = VIEWPORT_WIDTH / 2;
  const CENTER_Y = VIEWPORT_HEIGHT / 2;
  const MIN_RADIUS = 150;
  const MAX_RADIUS = 350;

  // Initialize sperm in circular waiting room
  useEffect(() => {
    if (racers.length > 0 && spermStates.length === 0) {
      const initialStates: WaitingSpermState[] = racers.map((racer, index) => {
        return {
          id: racer.id,
          name: racer.name,
          color: racer.color,
          angle: (index / racers.length) * Math.PI * 2, // Spread evenly around circle
          radius: MIN_RADIUS + Math.random() * (MAX_RADIUS - MIN_RADIUS),
          angularSpeed: 0.005 + Math.random() * 0.01, // Random rotation speed
          tailPhase: Math.random() * Math.PI * 2,
          swimPhase: Math.random() * Math.PI * 2,
        };
      });
      setSpermStates(initialStates);
    }
  }, [racers]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) {
      onCountdownComplete();
      return;
    }

    const timer = setTimeout(() => {
      // Timer handled by parent component
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onCountdownComplete]);

  // Animation loop
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const animate = () => {
      // Update sperm positions
      setSpermStates((prevStates) => {
        return prevStates.map((sperm) => {
          // Move around circle
          let newAngle = sperm.angle + sperm.angularSpeed;
          if (newAngle > Math.PI * 2) newAngle -= Math.PI * 2;

          // Slight radius variation (swimming in/out)
          const radiusVariation = Math.sin(Date.now() / 1000 + sperm.swimPhase) * 20;
          const newRadius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, sperm.radius + radiusVariation * 0.01));

          return {
            ...sperm,
            angle: newAngle,
            radius: newRadius,
          };
        });
      });

      // Draw scene
      drawScene(ctx);

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [spermStates]);

  const drawScene = (ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    // Draw circular arena boundary
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, MAX_RADIUS + 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw inner circle
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, MIN_RADIUS - 50, 0, Math.PI * 2);
    ctx.stroke();

    // Draw sperm
    spermStates.forEach((sperm) => {
      const x = CENTER_X + Math.cos(sperm.angle) * sperm.radius;
      const y = CENTER_Y + Math.sin(sperm.angle) * sperm.radius;
      const angle = sperm.angle + Math.PI / 2; // Face direction of movement

      drawSperm(ctx, sperm, x, y, angle);
    });

    // Draw countdown text
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 8;
    ctx.fillText(`ROUND ${roundNumber}`, CENTER_X, CENTER_Y - 50);
    
    ctx.font = 'bold 36px Arial';
    ctx.fillStyle = countdown <= 3 ? '#FF6B6B' : '#4ECDC4';
    ctx.fillText(`Starting in ${countdown}...`, CENTER_X, CENTER_Y + 20);
    
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText(`${spermStates.length} Racers Qualified`, CENTER_X, CENTER_Y + 60);
    
    ctx.shadowBlur = 0;
    ctx.textAlign = 'left';
  };

  const drawSperm = (ctx: CanvasRenderingContext2D, sperm: WaitingSpermState, x: number, y: number, angle: number) => {
    const time = Date.now() / 1000;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Draw tail
    drawSpermTail(ctx, sperm, time);

    // Draw head
    ctx.fillStyle = sperm.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const drawSpermTail = (ctx: CanvasRenderingContext2D, sperm: WaitingSpermState, time: number) => {
    const tailLength = 18;
    const segments = 8;

    ctx.strokeStyle = sperm.color;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();

    for (let i = 0; i < segments; i++) {
      const t = i / segments;
      const x = -t * tailLength;
      
      const waveFrequency = 6;
      const wave = Math.sin(time * waveFrequency + sperm.tailPhase - t * 8) * 2.5 * (1 - t * 0.5);
      const y = wave;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();
  };

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={VIEWPORT_WIDTH}
        height={VIEWPORT_HEIGHT}
        className="border-4 border-white/20 rounded-lg shadow-2xl"
      />
    </div>
  );
}

