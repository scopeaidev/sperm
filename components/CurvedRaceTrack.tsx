'use client';

import { useRef, useEffect, useState } from 'react';

interface SpermRacer {
  id: string;
  name: string;
  color: string;
  speed: number;
  lane: number;
}

interface CurvedRaceTrackProps {
  racers: SpermRacer[];
  isRacing: boolean;
  onRaceComplete?: (results: SpermRacer[]) => void;
}

interface SpermState {
  id: string;
  name: string;
  color: string;
  speed: number;
  progress: number; // 0-1 along the track
  x: number;
  y: number;
  angle: number;
  finished: boolean;
  tailPhase: number;
  swimPhase: number;
  pathIndex: number; // Which path this sperm is on
  speedVariation?: number; // Current speed multiplier (smoothly interpolated)
  targetSpeedVariation?: number; // Target speed multiplier to interpolate towards
  lastSpeedChange?: number; // Timestamp of last speed change
  inWaitingBox?: boolean; // Is this sperm in the waiting box?
  waitingBoxPosition?: { x: number; y: number }; // Random position in waiting box
  isFalling?: boolean; // Is this sperm falling through trap door?
  fallVelocity?: number; // Falling speed
  inTunnel?: boolean; // Is this sperm swimming through the tunnel?
  tunnelProgress?: number; // Progress through tunnel (0-1)
}

// Define the curved track path with waypoints
interface TrackPoint {
  x: number;
  y: number;
  width: number;
}

export default function CurvedRaceTrack({ racers, isRacing, onRaceComplete }: CurvedRaceTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spermStates, setSpermStates] = useState<SpermState[]>([]);
  const animationFrameRef = useRef<number>();
  const cameraXRef = useRef<number>(0);
  const cameraYRef = useRef<number>(0);
  const cameraZoomRef = useRef<number>(0.8); // Fixed zoom to see all paths
  const cameraTargetXRef = useRef<number>(0); // Smooth target position
  const cameraTargetYRef = useRef<number>(0); // Smooth target position
  const wideAngleFixedXRef = useRef<number | null>(null); // Fixed position for wide angle
  const wideAngleFixedYRef = useRef<number | null>(null); // Fixed position for wide angle
  const lastCameraLeaderRef = useRef<string | null>(null); // Track who camera is following
  const cameraStartTimeRef = useRef<number>(Date.now()); // Track when race started for wide angle timing

  // Checkpoint tracking
  const checkpoint1PassedRef = useRef<boolean>(false); // Has checkpoint 1 been reached?
  const checkpoint1TimeRef = useRef<number | null>(null); // When did first sperm reach checkpoint?
  const eliminatedSpermRef = useRef<Set<string>>(new Set()); // Track eliminated sperm IDs
  const waitingRoomFullRef = useRef<boolean>(false); // Is waiting room at 50% capacity?
  const trapDoorOpenRef = useRef<boolean>(false); // Is trap door open for losers?

  const VIEWPORT_WIDTH = 1400;
  const VIEWPORT_HEIGHT = 800;
  const PATH_WIDTH = 200; // Wide single path for all sperm
  const PATH_SPACING = 0; // Not needed - only one path

  // Catmull-Rom spline interpolation for SMOOTH curves (not sharp corners)
  const catmullRomSpline = (p0: TrackPoint, p1: TrackPoint, p2: TrackPoint, p3: TrackPoint, t: number) => {
    const t2 = t * t;
    const t3 = t2 * t;

    // Catmull-Rom formula for smooth curves
    const x = 0.5 * (
      (2 * p1.x) +
      (-p0.x + p2.x) * t +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
    );

    const y = 0.5 * (
      (2 * p1.y) +
      (-p0.y + p2.y) * t +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
    );

    return { x, y, width: PATH_WIDTH };
  };

  // Helper function to create SMOOTH CURVED path using splines
  const createSmoothPath = (waypoints: TrackPoint[]): TrackPoint[] => {
    const smoothPath: TrackPoint[] = [];
    const segmentsPerCurve = 30; // More segments = smoother curves

    for (let i = 0; i < waypoints.length - 1; i++) {
      // Get 4 points for Catmull-Rom spline (p0, p1, p2, p3)
      const p0 = waypoints[Math.max(0, i - 1)];
      const p1 = waypoints[i];
      const p2 = waypoints[i + 1];
      const p3 = waypoints[Math.min(waypoints.length - 1, i + 2)];

      // Generate smooth curve between p1 and p2
      for (let j = 0; j < segmentsPerCurve; j++) {
        const t = j / segmentsPerCurve;
        const point = catmullRomSpline(p0, p1, p2, p3, t);
        smoothPath.push(point);
      }
    }

    // Add final point
    smoothPath.push(waypoints[waypoints.length - 1]);

    return smoothPath;
  };

  // Define path: JUST Stage 1 for now
  const START_X = 100;
  const START_Y = 400;
  const FINISH_X = 22000; // Stage 1 finish line / Checkpoint 1

  // STAGE 1 - ORIGINAL PERFECT PATH (EXACTLY as before!)
  const waypoints: TrackPoint[] = [
    { x: START_X, y: START_Y, width: PATH_WIDTH },
    { x: 700, y: 400, width: PATH_WIDTH },
    { x: 1400, y: 380, width: PATH_WIDTH }, // Start going up
    { x: 2100, y: 340, width: PATH_WIDTH },
    { x: 2800, y: 280, width: PATH_WIDTH }, // Going up
    { x: 3500, y: 200, width: PATH_WIDTH }, // High!
    { x: 4200, y: 120, width: PATH_WIDTH }, // Very high!
    { x: 4900, y: 80, width: PATH_WIDTH }, // PEAK 1 - way up!
    { x: 5600, y: 100, width: PATH_WIDTH }, // Start coming down
    { x: 6300, y: 150, width: PATH_WIDTH },
    { x: 7000, y: 220, width: PATH_WIDTH }, // Coming down
    { x: 7700, y: 310, width: PATH_WIDTH },
    { x: 8400, y: 400, width: PATH_WIDTH }, // Back to middle
    { x: 9100, y: 490, width: PATH_WIDTH }, // Now going DOWN
    { x: 9800, y: 570, width: PATH_WIDTH },
    { x: 10500, y: 640, width: PATH_WIDTH }, // Going down
    { x: 11200, y: 690, width: PATH_WIDTH }, // Low!
    { x: 11900, y: 720, width: PATH_WIDTH }, // VALLEY 1 - way down!
    { x: 12600, y: 700, width: PATH_WIDTH }, // Start coming up
    { x: 13300, y: 650, width: PATH_WIDTH },
    { x: 14000, y: 580, width: PATH_WIDTH }, // Coming up
    { x: 14700, y: 490, width: PATH_WIDTH },
    { x: 15400, y: 380, width: PATH_WIDTH }, // Going up again
    { x: 16100, y: 260, width: PATH_WIDTH },
    { x: 16800, y: 150, width: PATH_WIDTH }, // High again!
    { x: 17500, y: 100, width: PATH_WIDTH }, // PEAK 2 - high!
    { x: 18200, y: 120, width: PATH_WIDTH }, // Start final descent
    { x: 18900, y: 180, width: PATH_WIDTH },
    { x: 19600, y: 260, width: PATH_WIDTH }, // Coming down
    { x: 20300, y: 340, width: PATH_WIDTH },
    { x: 21000, y: 390, width: PATH_WIDTH }, // Almost level
    { x: 21500, y: 400, width: PATH_WIDTH }, // Level
    { x: FINISH_X, y: 400, width: PATH_WIDTH }, // FINISH LINE / CHECKPOINT 1!
  ];

  // WAITING ROOM - wider box that looks like part of the track (VERY CLOSE!)
  const WAITING_ROOM = {
    x: 22300, // Very close to checkpoint
    y: 200,
    width: 800,
    height: 400,
    pathWidth: 200, // Wider than normal track
  };

  // TUNNEL - very short wavy connection from finish line to waiting room (50% height of track, 3x shorter)
  const TUNNEL_WIDTH = PATH_WIDTH * 0.5; // 50% of track height
  const createTunnelPath = (): TrackPoint[] => {
    const points: TrackPoint[] = [];
    const startX = 22000;
    const startY = 400;
    const endX = WAITING_ROOM.x;
    const endY = WAITING_ROOM.y + WAITING_ROOM.height / 2;
    const segments = 8; // Much fewer segments for very short tunnel (was 15)

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = startX + (endX - startX) * t;
      // Small wavy path
      const wave = Math.sin(t * Math.PI * 2) * 15;
      const y = startY + (endY - startY) * t + wave;
      points.push({ x, y, width: TUNNEL_WIDTH }); // Smaller tunnel
    }
    return points;
  };

  const TUNNEL_PATH = createTunnelPath();

  // Calculate total path length for progress tracking
  const STAGE1_PROGRESS_END = 1.0; // End of stage 1 at x=22000
  const TUNNEL_PROGRESS_START = 1.0;
  const TUNNEL_PROGRESS_END = 1.05; // Small progress range for tunnel
  const WAITING_ROOM_PROGRESS = 1.05; // Progress value when in waiting room

  const paths: TrackPoint[][] = [
    createSmoothPath(waypoints) // Create smooth path with many interpolated points
  ];

  // Initialize sperm states - ALL on the SAME path (path 0) but SPREAD OUT
  useEffect(() => {
    if (racers.length > 0 && spermStates.length === 0) {
      const initialStates: SpermState[] = racers.map((racer, index) => {
        // ALL sperm on path 0 (the only path)
        const pathIndex = 0;
        const startPath = paths[pathIndex];

        // Random starting offset across the path width
        const randomOffset = (Math.random() - 0.5) * PATH_WIDTH * 0.7; // Spread across 70% of path width

        return {
          ...racer,
          speed: 0.7 + Math.random() * 0.6, // Middle range: 0.7 to 1.3
          progress: 0,
          x: startPath[0].x,
          y: startPath[0].y + randomOffset, // Random Y offset at start
          angle: 0,
          finished: false,
          tailPhase: Math.random() * Math.PI * 2,
          swimPhase: Math.random() * Math.PI * 2,
          pathIndex: pathIndex,
          // Add properties for dynamic speed changes
          speedVariation: 0.85 + Math.random() * 0.3, // Middle multiplier: 0.85 to 1.15
          lastSpeedChange: 0, // Track when speed last changed
        };
      });
      setSpermStates(initialStates);
      console.log('Initialized sperm states:', initialStates.length, 'all on single path');
    }
  }, [racers]);

  // Get position along a specific path
  const getTrackPosition = (progress: number, pathIndex: number) => {
    const trackPath = paths[pathIndex];
    const totalPoints = trackPath.length - 1;
    const scaledProgress = progress * totalPoints;
    const index = Math.floor(scaledProgress);
    const t = scaledProgress - index;

    if (index >= totalPoints) {
      return trackPath[totalPoints];
    }

    const p1 = trackPath[index];
    const p2 = trackPath[index + 1];

    // LINEAR interpolation - constant speed (no smoothstep that slows down)
    // Path is already smooth from Catmull-Rom splines
    return {
      x: p1.x + (p2.x - p1.x) * t,
      y: p1.y + (p2.y - p1.y) * t,
      width: p1.width + (p2.width - p1.width) * t,
    };
  };

  // Get angle of track at position
  const getTrackAngle = (progress: number, pathIndex: number) => {
    const trackPath = paths[pathIndex];
    const totalPoints = trackPath.length - 1;
    const scaledProgress = progress * totalPoints;
    const index = Math.floor(scaledProgress);

    if (index >= totalPoints - 1) {
      const p1 = trackPath[totalPoints - 1];
      const p2 = trackPath[totalPoints];
      return Math.atan2(p2.y - p1.y, p2.x - p1.x);
    }

    const p1 = trackPath[index];
    const p2 = trackPath[index + 1];
    return Math.atan2(p2.y - p1.y, p2.x - p1.x);
  };

  // Animation loop with smooth 60fps updates
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const animate = () => {
      // Update sperm positions ONLY if racing
      if (isRacing) {
        setSpermStates((prevStates) => {
          const now = Date.now();

          // Filter out eliminated sperm
          let activeStates = prevStates.filter(sperm => !eliminatedSpermRef.current.has(sperm.id));

          const newStates = activeStates.map((sperm) => {
            // If sperm is falling through trap door
            if (sperm.isFalling) {
              const fallVelocity = (sperm.fallVelocity || 0) + 0.2; // Slower gravity acceleration
              const newY = sperm.y + fallVelocity;
              // Random horizontal drift while falling
              const driftX = Math.sin(now / 500 + sperm.swimPhase) * 0.5;

              return {
                ...sperm,
                x: sperm.x + driftX,
                y: newY,
                fallVelocity: fallVelocity,
                angle: sperm.angle + 0.05, // Slower spin while falling
              };
            }

            // If sperm is in waiting box, just make them swim around in place
            if (sperm.inWaitingBox && sperm.waitingBoxPosition) {
              const swimX = Math.sin(now / 800 + sperm.swimPhase) * 20;
              const swimY = Math.cos(now / 1000 + sperm.swimPhase * 1.3) * 20;

              // Calculate new position
              let newX = sperm.waitingBoxPosition.x + swimX;
              let newY = sperm.waitingBoxPosition.y + swimY;

              // Keep within waiting room boundaries
              const margin = 20; // Keep away from edges
              newX = Math.max(WAITING_ROOM.x + margin, Math.min(WAITING_ROOM.x + WAITING_ROOM.width - margin, newX));
              newY = Math.max(WAITING_ROOM.y + margin, Math.min(WAITING_ROOM.y + WAITING_ROOM.height - margin, newY));

              return {
                ...sperm,
                x: newX,
                y: newY,
                angle: Math.sin(now / 500 + sperm.swimPhase) * 0.3,
              };
            }

            // If sperm is swimming through tunnel
            if (sperm.inTunnel) {
              const tunnelProgress = (sperm.tunnelProgress || 0) + 0.002; // Even slower swim through tunnel

              if (tunnelProgress >= 1.0) {
                // Reached end of tunnel - smoothly enter waiting room
                // Assign target position if not already set
                if (!sperm.waitingBoxPosition) {
                  const targetX = WAITING_ROOM.x + Math.random() * WAITING_ROOM.width;
                  const targetY = WAITING_ROOM.y + Math.random() * WAITING_ROOM.height;

                  return {
                    ...sperm,
                    tunnelProgress: tunnelProgress,
                    waitingBoxPosition: { x: targetX, y: targetY },
                  };
                }

                // Calculate if we need to keep swimming to target
                const targetX = sperm.waitingBoxPosition.x;
                const targetY = sperm.waitingBoxPosition.y;
                const distToTarget = Math.sqrt(
                  Math.pow(targetX - sperm.x, 2) + Math.pow(targetY - sperm.y, 2)
                );

                if (distToTarget < 5) {
                  // Close enough - settle into waiting position
                  return {
                    ...sperm,
                    inTunnel: false,
                    inWaitingBox: true,
                    x: targetX,
                    y: targetY,
                    angle: 0, // Reset angle to prevent spinning
                  };
                } else {
                  // Keep swimming towards target position smoothly
                  const targetAngle = Math.atan2(targetY - sperm.y, targetX - sperm.x);
                  const currentAngle = sperm.angle || 0;

                  // Smooth angle transition to prevent spinning
                  let angleDiff = targetAngle - currentAngle;
                  // Normalize angle difference to -PI to PI
                  while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                  while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                  const smoothAngle = currentAngle + angleDiff * 0.1; // Smooth rotation

                  const swimSpeed = 1.5;

                  return {
                    ...sperm,
                    tunnelProgress: tunnelProgress,
                    x: sperm.x + Math.cos(smoothAngle) * swimSpeed,
                    y: sperm.y + Math.sin(smoothAngle) * swimSpeed,
                    angle: smoothAngle,
                  };
                }
              }

              // Get smooth position along tunnel path using interpolation
              const exactIndex = tunnelProgress * (TUNNEL_PATH.length - 1);
              const lowerIndex = Math.floor(exactIndex);
              const upperIndex = Math.min(lowerIndex + 1, TUNNEL_PATH.length - 1);
              const t = exactIndex - lowerIndex; // Interpolation factor

              const lowerPoint = TUNNEL_PATH[lowerIndex];
              const upperPoint = TUNNEL_PATH[upperIndex];

              // Smooth interpolation between points
              const baseX = lowerPoint.x + (upperPoint.x - lowerPoint.x) * t;
              const baseY = lowerPoint.y + (upperPoint.y - lowerPoint.y) * t;

              // Calculate smooth angle
              const angle = Math.atan2(upperPoint.y - lowerPoint.y, upperPoint.x - lowerPoint.x);

              // Add subtle lateral swimming motion
              const lateralOffset = Math.sin(now / 1500 + sperm.swimPhase) * (TUNNEL_WIDTH * 0.15);
              const perpX = -Math.sin(angle) * lateralOffset;
              const perpY = Math.cos(angle) * lateralOffset;

              return {
                ...sperm,
                tunnelProgress: tunnelProgress,
                x: baseX + perpX,
                y: baseY + perpY,
                angle: angle,
              };
            }

            if (sperm.finished) return sperm;

            // SMOOTH GRADUAL SPEED CHANGES - no abrupt jumps, TIGHTER RANGE for closer racing
            let currentSpeed = sperm.speed;
            let targetSpeedVariation = sperm.targetSpeedVariation || 1.0;
            let currentSpeedVariation = sperm.speedVariation || 1.0;
            let lastSpeedChange = sperm.lastSpeedChange || 0;

            // Set new target speed every 5-8 seconds
            if (now - lastSpeedChange > 5000 + Math.random() * 3000) {
              // Random target speed (middle range for balanced racing)
              targetSpeedVariation = 0.85 + Math.random() * 0.3; // 0.85x to 1.15x speed
              lastSpeedChange = now;
            }

            // SMOOTHLY interpolate towards target speed (no jumps!)
            const speedTransitionRate = 0.002; // Very gradual transition
            currentSpeedVariation += (targetSpeedVariation - currentSpeedVariation) * speedTransitionRate;

            // Very subtle frame-to-frame variation (almost none)
            const frameRandomness = 0.99 + Math.random() * 0.02; // 0.99 to 1.01 (was 0.98 to 1.02)
            const effectiveSpeed = currentSpeed * currentSpeedVariation * frameRandomness;

            // MUCH SLOWER base speed - takes ~90-120 seconds to complete
            const speedIncrement = effectiveSpeed * 0.000015; // Much slower (was 0.00004)
            const newProgress = Math.min(1, sperm.progress + speedIncrement);

            // Get position on sperm's assigned path
            const trackPos = getTrackPosition(newProgress, sperm.pathIndex);
            const trackAngle = getTrackAngle(newProgress, sperm.pathIndex);

            // Check if reached checkpoint (x >= 22000)
            const reachedCheckpoint = trackPos.x >= 22000;

            if (reachedCheckpoint && !sperm.inWaitingBox && !sperm.isFalling && !sperm.inTunnel) {
              // Check if waiting room is full (50% capacity reached)
              const spermInBox = activeStates.filter(s => s.inWaitingBox).length;
              const spermInTunnel = activeStates.filter(s => s.inTunnel).length;
              const totalSperm = activeStates.length;
              const capacity = Math.ceil(totalSperm / 2);

              if ((spermInBox + spermInTunnel) < capacity && !waitingRoomFullRef.current) {
                // Room available - enter tunnel to swim to waiting room
                const tunnelStart = TUNNEL_PATH[0];

                return {
                  ...sperm,
                  progress: newProgress,
                  x: tunnelStart.x,
                  y: tunnelStart.y,
                  angle: trackAngle,
                  inTunnel: true,
                  tunnelProgress: 0,
                  speedVariation: currentSpeedVariation,
                  targetSpeedVariation: targetSpeedVariation,
                  lastSpeedChange: lastSpeedChange,
                };
              } else {
                // Waiting room at capacity - close it immediately!
                if (!waitingRoomFullRef.current && (spermInBox + spermInTunnel) >= capacity) {
                  waitingRoomFullRef.current = true;
                  trapDoorOpenRef.current = true;
                  console.log(`Waiting room FULL! ${spermInBox + spermInTunnel}/${totalSperm} tracked. Tunnel closing NOW!`);
                }

                // Just keep moving forward but start falling (no path to follow)
                return {
                  ...sperm,
                  progress: newProgress,
                  x: trackPos.x,
                  y: trackPos.y,
                  angle: trackAngle,
                  isFalling: true,
                  fallVelocity: 0,
                  speedVariation: currentSpeedVariation,
                  targetSpeedVariation: targetSpeedVariation,
                  lastSpeedChange: lastSpeedChange,
                };
              }
            }

            // MORE lateral movement for spread out appearance
            // Each sperm has unique swimming pattern based on swimPhase
            const lateralOffset = Math.sin(now / 1200 + sperm.swimPhase) * (PATH_WIDTH * 0.25);
            const perpX = -Math.sin(trackAngle) * lateralOffset;
            const perpY = Math.cos(trackAngle) * lateralOffset;

            return {
              ...sperm,
              progress: newProgress,
              x: trackPos.x + perpX,
              y: trackPos.y + perpY,
              angle: trackAngle,
              finished: newProgress >= 1,
              speedVariation: currentSpeedVariation,
              targetSpeedVariation: targetSpeedVariation,
              lastSpeedChange: lastSpeedChange,
            };
          });

          // CHECKPOINT 1 DETECTION - Check if any sperm in tunnel or waiting box
          let spermInTunnel = newStates.filter(s => s.inTunnel);
          let spermInBox = newStates.filter(s => s.inWaitingBox);

          if ((spermInTunnel.length > 0 || spermInBox.length > 0) && !checkpoint1PassedRef.current) {
            // First sperm reached checkpoint!
            checkpoint1PassedRef.current = true;
            checkpoint1TimeRef.current = now;
            console.log(`Checkpoint 1 reached! ${spermInTunnel.length} in tunnel, ${spermInBox.length} in waiting box`);
          }

          // If waiting room just closed, teleport any remaining sperm in tunnel
          let finalStates = newStates;
          if (waitingRoomFullRef.current && spermInTunnel.length > 0) {
            finalStates = newStates.map(s => {
              if (s.inTunnel) {
                const targetX = WAITING_ROOM.x + Math.random() * WAITING_ROOM.width;
                const targetY = WAITING_ROOM.y + Math.random() * WAITING_ROOM.height;
                console.log(`Teleporting sperm ${s.id} from tunnel to waiting room`);
                return {
                  ...s,
                  inTunnel: false,
                  inWaitingBox: true,
                  waitingBoxPosition: { x: targetX, y: targetY },
                  x: targetX,
                  y: targetY,
                  angle: 0,
                };
              }
              return s;
            });
          }

          // Remove sperm that fell too far (off screen)
          const filteredStates = finalStates.filter(s => {
            if (s.isFalling && s.y > 1000) {
              // Fell off screen - remove completely
              eliminatedSpermRef.current.add(s.id);
              return false;
            }
            return true;
          });

          // Check if race is complete
          const allFinished = filteredStates.every((s) => s.finished);
          if (allFinished && onRaceComplete) {
            const sorted = [...filteredStates].sort((a, b) => b.progress - a.progress);
            onRaceComplete(sorted as any);
          }

          return filteredStates;
        });
      }

      // Always draw the scene
      drawScene(ctx);

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isRacing, spermStates]);

  const drawScene = (ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    // Add grunge texture
    drawGrungeBackground(ctx);

    // Update camera to follow leader
    updateCamera();

    ctx.save();

    // Apply camera transform with zoom
    ctx.translate(VIEWPORT_WIDTH / 2, VIEWPORT_HEIGHT / 2);
    ctx.scale(cameraZoomRef.current, cameraZoomRef.current);
    ctx.translate(-VIEWPORT_WIDTH / 2, -VIEWPORT_HEIGHT / 2);
    ctx.translate(-cameraXRef.current, -cameraYRef.current);

    // Draw all paths
    drawAllPaths(ctx);

    // Draw sperm
    if (spermStates.length > 0) {
      spermStates.forEach((sperm) => drawSperm(ctx, sperm));
    } else {
      // Debug: show if no sperm
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px Arial';
      ctx.fillText('No sperm to draw', 500, 400);
    }

    ctx.restore();

    // Draw UI overlay
    drawOverlay(ctx);
  };

  const drawGrungeBackground = (ctx: CanvasRenderingContext2D) => {
    // Simple dark gray background
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
  };

  const updateCamera = () => {
    if (spermStates.length === 0) return;

    const now = Date.now();
    const elapsed = (now - cameraStartTimeRef.current) / 1000; // Seconds since race start

    // Every 12 seconds, switch to wide angle for 6 seconds
    const cycleTime = elapsed % 18; // 12 seconds close + 6 seconds wide = 18 second cycle
    const isWideAngle = cycleTime >= 12; // Wide angle for last 6 seconds of cycle

    // Check if any sperm has reached checkpoint line (x >= 22000)
    const anyAtCheckpoint = spermStates.some(s => s.progress >= 1.0 || s.x >= 22000);

    if (anyAtCheckpoint) {
      // LOCK CAMERA ON CHECKPOINT LINE - center it in the frame
      const checkpointCenterX = 22000; // Checkpoint line itself
      const checkpointCenterY = 400;

      if (isWideAngle) {
        // WIDE ANGLE VIEW - show checkpoint area
        if (wideAngleFixedXRef.current === null || wideAngleFixedYRef.current === null) {
          wideAngleFixedXRef.current = checkpointCenterX - VIEWPORT_WIDTH / 2;
          wideAngleFixedYRef.current = checkpointCenterY - VIEWPORT_HEIGHT / 2;
        }

        const targetZoom = 0.35;

        cameraTargetXRef.current = wideAngleFixedXRef.current;
        cameraTargetYRef.current = wideAngleFixedYRef.current;

        cameraXRef.current += (cameraTargetXRef.current - cameraXRef.current) * 0.005;
        cameraYRef.current += (cameraTargetYRef.current - cameraYRef.current) * 0.005;
        cameraZoomRef.current += (targetZoom - cameraZoomRef.current) * 0.0015;
      } else {
        // CLOSE-UP VIEW - locked on checkpoint line (centered)
        wideAngleFixedXRef.current = null;
        wideAngleFixedYRef.current = null;

        const desiredX = checkpointCenterX - VIEWPORT_WIDTH / 2;
        const desiredY = checkpointCenterY - VIEWPORT_HEIGHT / 2;
        const targetZoom = 1.0;

        cameraTargetXRef.current += (desiredX - cameraTargetXRef.current) * 0.01;
        cameraTargetYRef.current += (desiredY - cameraTargetYRef.current) * 0.01;

        cameraXRef.current += (cameraTargetXRef.current - cameraXRef.current) * 0.0075;
        cameraYRef.current += (cameraTargetYRef.current - cameraYRef.current) * 0.0075;
        cameraZoomRef.current += (targetZoom - cameraZoomRef.current) * 0.002;
      }
      return; // Exit early - camera is locked
    }

    // BEFORE CHECKPOINT - Camera follows the LEADER
    const sorted = [...spermStates]
      .filter(s => !s.inWaitingBox && !s.isFalling && !s.inTunnel)
      .sort((a, b) => b.progress - a.progress);
    const leader = sorted[0] || spermStates[0];

    const leaderChanged = lastCameraLeaderRef.current !== null && lastCameraLeaderRef.current !== leader.id;
    lastCameraLeaderRef.current = leader.id;

    if (isWideAngle) {
      // WIDE ANGLE VIEW - FIXED POSITION (doesn't move)
      // Lock onto the position where wide angle started
      if (wideAngleFixedXRef.current === null || wideAngleFixedYRef.current === null) {
        // First frame of wide angle - capture current leader position as fixed point
        wideAngleFixedXRef.current = leader.x - VIEWPORT_WIDTH / 2;
        wideAngleFixedYRef.current = leader.y - VIEWPORT_HEIGHT / 2;
      }

      const targetZoom = 0.35; // Much wider zoom

      // Set target to fixed position (doesn't change)
      cameraTargetXRef.current = wideAngleFixedXRef.current;
      cameraTargetYRef.current = wideAngleFixedYRef.current;

      // ULTRA GRADUAL transition to wide angle - camera moves to fixed spot and stays there
      cameraXRef.current += (cameraTargetXRef.current - cameraXRef.current) * 0.005;
      cameraYRef.current += (cameraTargetYRef.current - cameraYRef.current) * 0.005;
      cameraZoomRef.current += (targetZoom - cameraZoomRef.current) * 0.0015; // 2x slower zoom
    } else {
      // Reset fixed position when exiting wide angle
      wideAngleFixedXRef.current = null;
      wideAngleFixedYRef.current = null;
      // CLOSE-UP VIEW - follow leader
      const desiredX = leader.x - VIEWPORT_WIDTH / 2;
      const desiredY = leader.y - VIEWPORT_HEIGHT / 2;
      const targetZoom = 1.0; // Normal zoom focused on leader

      // TWO-STAGE SMOOTHING for ultra smooth leader changes - 2x slower:
      // Stage 1: Smoothly move the target (this prevents snapping when leader changes)
      const targetSmoothingFactor = leaderChanged ? 0.0025 : 0.01; // Was 0.005/0.02 - 2x slower
      cameraTargetXRef.current += (desiredX - cameraTargetXRef.current) * targetSmoothingFactor;
      cameraTargetYRef.current += (desiredY - cameraTargetYRef.current) * targetSmoothingFactor;

      // Stage 2: Smoothly move camera to target - 2x slower
      cameraXRef.current += (cameraTargetXRef.current - cameraXRef.current) * 0.0075; // Was 0.015
      cameraYRef.current += (cameraTargetYRef.current - cameraYRef.current) * 0.0075; // Was 0.015
      cameraZoomRef.current += (targetZoom - cameraZoomRef.current) * 0.002; // Was 0.004 - 2x slower
    }
  };

  const drawAllPaths = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    ctx.shadowBlur = 8;

    // Draw each path
    paths.forEach((path) => {
      // Top rail
      ctx.beginPath();
      path.forEach((point, i) => {
        const x = point.x;
        const y = point.y - point.width / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Bottom rail
      ctx.beginPath();
      path.forEach((point, i) => {
        const x = point.x;
        const y = point.y + point.width / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    ctx.shadowBlur = 0;

    // Draw FINISH LINE marker at x=22000
    const finishLineX = 22000;
    const checkpointClosed = waitingRoomFullRef.current;

    // Line color: green when open, red when closed
    ctx.strokeStyle = checkpointClosed ? '#FF0000' : '#00FF00';
    ctx.lineWidth = 6;
    ctx.setLineDash([20, 10]);
    ctx.shadowColor = checkpointClosed ? 'rgba(255, 0, 0, 0.8)' : 'rgba(0, 255, 0, 0.8)';
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.moveTo(finishLineX, 200);
    ctx.lineTo(finishLineX, 600);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Draw "CHECKPOINT 1" text (white, no background)
    ctx.save();
    ctx.translate(finishLineX, 180);

    // Draw white text with shadow
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 8;
    ctx.fillText('CHECKPOINT 1', 0, 0);
    ctx.restore();

    // Draw WAVY TUNNEL connecting finish line to waiting room (track-style)
    // ONLY draw if waiting room is NOT full (tunnel disappears when closed)
    if (!waitingRoomFullRef.current) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
      ctx.shadowBlur = 8;

      // Connect race track end to tunnel start
      // Get the last point of the main track
      const lastTrackPoint = paths[0][paths[0].length - 1];
      const tunnelStart = TUNNEL_PATH[0];

      // Draw connecting lines from track to tunnel
      ctx.beginPath();
      ctx.moveTo(lastTrackPoint.x, lastTrackPoint.y - lastTrackPoint.width / 2); // Top of track
      ctx.lineTo(tunnelStart.x, tunnelStart.y - tunnelStart.width / 2); // Top of tunnel
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(lastTrackPoint.x, lastTrackPoint.y + lastTrackPoint.width / 2); // Bottom of track
      ctx.lineTo(tunnelStart.x, tunnelStart.y + tunnelStart.width / 2); // Bottom of tunnel
      ctx.stroke();

      // Top rail of tunnel
      ctx.beginPath();
      TUNNEL_PATH.forEach((point, i) => {
        const x = point.x;
        const y = point.y - point.width / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Bottom rail of tunnel
      ctx.beginPath();
      TUNNEL_PATH.forEach((point, i) => {
        const x = point.x;
        const y = point.y + point.width / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    ctx.shadowBlur = 0;

    // Draw WAITING ROOM (track-style box - wider than normal track)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    ctx.shadowBlur = 10;

    // Get tunnel end point to connect properly
    const tunnelEnd = TUNNEL_PATH[TUNNEL_PATH.length - 1];
    const tunnelEndTopY = tunnelEnd.y - tunnelEnd.width / 2;
    const tunnelEndBottomY = tunnelEnd.y + tunnelEnd.width / 2;

    // Top border
    ctx.beginPath();
    ctx.moveTo(WAITING_ROOM.x, WAITING_ROOM.y);
    ctx.lineTo(WAITING_ROOM.x + WAITING_ROOM.width, WAITING_ROOM.y);
    ctx.stroke();

    // Bottom border
    ctx.beginPath();
    ctx.moveTo(WAITING_ROOM.x, WAITING_ROOM.y + WAITING_ROOM.height);
    ctx.lineTo(WAITING_ROOM.x + WAITING_ROOM.width, WAITING_ROOM.y + WAITING_ROOM.height);
    ctx.stroke();

    // Left border - OPEN where tunnel connects (draw in two segments) OR CLOSED if tunnel disappeared
    if (waitingRoomFullRef.current) {
      // Tunnel is gone - draw full closed left border
      ctx.beginPath();
      ctx.moveTo(WAITING_ROOM.x, WAITING_ROOM.y);
      ctx.lineTo(WAITING_ROOM.x, WAITING_ROOM.y + WAITING_ROOM.height);
      ctx.stroke();
    } else {
      // Tunnel is open - draw left border in two segments with gap
      // Top segment (from top corner to tunnel entrance top)
      ctx.beginPath();
      ctx.moveTo(WAITING_ROOM.x, WAITING_ROOM.y);
      ctx.lineTo(WAITING_ROOM.x, tunnelEndTopY);
      ctx.stroke();

      // Bottom segment (from tunnel entrance bottom to bottom corner)
      ctx.beginPath();
      ctx.moveTo(WAITING_ROOM.x, tunnelEndBottomY);
      ctx.lineTo(WAITING_ROOM.x, WAITING_ROOM.y + WAITING_ROOM.height);
      ctx.stroke();
    }

    // Right border
    ctx.beginPath();
    ctx.moveTo(WAITING_ROOM.x + WAITING_ROOM.width, WAITING_ROOM.y);
    ctx.lineTo(WAITING_ROOM.x + WAITING_ROOM.width, WAITING_ROOM.y + WAITING_ROOM.height);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.setLineDash([]);

    // Draw "QUALIFIED" text
    ctx.save();
    ctx.translate(WAITING_ROOM.x + WAITING_ROOM.width / 2, WAITING_ROOM.y - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 8;
    ctx.fillText(`QUALIFIED`, 0, 0);
    ctx.restore();
  };

  const drawSperm = (ctx: CanvasRenderingContext2D, sperm: SpermState) => {
    const time = Date.now() / 1000;

    ctx.save();
    ctx.translate(sperm.x, sperm.y);
    ctx.rotate(sperm.angle);

    // Simplified rendering for performance - no glow
    ctx.shadowBlur = 0;

    // Draw tail - pass sperm speed for animation
    drawSpermTail(ctx, sperm, time);

    // Draw head (small)
    ctx.fillStyle = sperm.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const drawSpermTail = (ctx: CanvasRenderingContext2D, sperm: SpermState, time: number) => {
    const tailLength = 18;
    const segments = 8;

    ctx.strokeStyle = sperm.color;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();

    for (let i = 0; i < segments; i++) {
      const t = i / segments;
      const x = -t * tailLength;

      // FASTER tail wave motion - matches swimming speed
      // Speed based on sperm's actual speed (0.5-1.0) * 8 = 4-8 frequency
      const waveFrequency = 6 + sperm.speed * 4; // Faster tail for faster sperm
      const wave = Math.sin(time * waveFrequency + sperm.tailPhase - t * 8) * 2.5 * (1 - t * 0.5);
      const y = wave;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    ctx.stroke();
  };

  const drawOverlay = (ctx: CanvasRenderingContext2D) => {
    // Check if in wide angle mode
    const now = Date.now();
    const elapsed = (now - cameraStartTimeRef.current) / 1000;
    const cycleTime = elapsed % 18;
    const isWideAngle = cycleTime >= 12;

    // QUALIFIED counter - top left with black background
    const totalRacers = spermStates.length + eliminatedSpermRef.current.size;
    const qualifiedCount = spermStates.filter(s => s.inWaitingBox).length;
    const capacity = Math.ceil(totalRacers / 2); // 50% move on to next round

    ctx.save();
    // Black background box
    ctx.fillStyle = '#000000';
    ctx.fillRect(20, 20, 180, 50);

    // White text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`QUALIFIED`, 30, 45);
    ctx.font = 'bold 20px Arial';
    ctx.fillText(`${qualifiedCount}/${capacity}`, 30, 65);
    ctx.restore();

    // Show camera mode - bottom left with white text (no emoji)
    if (isWideAngle) {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'left';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText('WIDE ANGLE', 30, VIEWPORT_HEIGHT - 30);
      ctx.restore();
    }

    ctx.shadowBlur = 0;

    // Show leaderboard (top 5) - right side with header, 50% bigger
    const sorted = [...spermStates].sort((a, b) => b.progress - a.progress);

    ctx.save();
    // Leaderboard header
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'right';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 4;
    ctx.fillText('LEADERBOARD', VIEWPORT_WIDTH - 30, 70);

    // Leaderboard entries - 50% bigger (21px instead of 14px)
    ctx.font = 'bold 21px Arial';
    ctx.shadowBlur = 3;

    sorted.slice(0, 5).forEach((sperm, i) => {
      ctx.fillStyle = sperm.color;
      const displayName = sperm.name ? sperm.name.substring(0, 15) : `Racer ${i + 1}`;
      ctx.fillText(`${i + 1}. ${displayName}`, VIEWPORT_WIDTH - 30, 105 + i * 35);
    });
    ctx.restore();

    // Progress bar at bottom center - 50% of screen width, rounded
    const leader = sorted[0];
    if (leader) {
      const barWidth = VIEWPORT_WIDTH * 0.5; // 50% of screen width
      const barHeight = 40;
      const barX = (VIEWPORT_WIDTH - barWidth) / 2;
      const barY = VIEWPORT_HEIGHT - 60;
      const borderRadius = 20; // Rounded corners

      ctx.save();

      // Draw rounded rectangle background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barWidth, barHeight, borderRadius);
      ctx.fill();

      // Draw rounded rectangle progress fill (green)
      const progressWidth = barWidth * leader.progress;
      if (progressWidth > 0) {
        ctx.fillStyle = '#00FF00';
        ctx.beginPath();
        ctx.roundRect(barX, barY, progressWidth, barHeight, borderRadius);
        ctx.fill();
      }

      // Border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barWidth, barHeight, borderRadius);
      ctx.stroke();

      // Text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText(`${(leader.progress * 100).toFixed(0)}%`, VIEWPORT_WIDTH / 2, barY + 26);
      ctx.restore();
    }

    ctx.shadowBlur = 0;
  };

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={VIEWPORT_WIDTH}
        height={VIEWPORT_HEIGHT}
        className="w-full border-4 border-gray-900 rounded-lg shadow-2xl bg-black"
      />
    </div>
  );
}

