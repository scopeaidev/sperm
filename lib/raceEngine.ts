import { SpermRacer, RaceState } from './types';

// Generate random color for sperm
export const generateSpermColor = (): string => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B739', '#52B788',
    '#FF8FAB', '#6C5CE7', '#00B894', '#FDCB6E', '#E17055'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Initialize racers for a race
export const initializeRacers = (walletAddresses: string[]): SpermRacer[] => {
  return walletAddresses.map((address, index) => ({
    id: `racer-${index}`,
    walletAddress: address,
    x: 0,
    y: 50 + (index * 60), // Spread racers vertically in lanes
    speed: 0,
    color: generateSpermColor(),
    lane: index,
    progress: 0,
    finished: false,
  }));
};

// Race physics constants
const BASE_SPEED = 2;
const SPEED_VARIANCE = 1.5;
const ACCELERATION = 0.05;
const FRICTION = 0.98;
const RANDOM_BOOST_CHANCE = 0.02;
const RANDOM_SLOWDOWN_CHANCE = 0.015;

// Update racer position (called each frame)
export const updateRacerPosition = (racer: SpermRacer, deltaTime: number): SpermRacer => {
  if (racer.finished) return racer;

  // Apply random events
  let speedModifier = 1;
  if (Math.random() < RANDOM_BOOST_CHANCE) {
    speedModifier = 1.3; // Speed boost
  } else if (Math.random() < RANDOM_SLOWDOWN_CHANCE) {
    speedModifier = 0.7; // Slowdown
  }

  // Calculate new speed with acceleration and variance
  const targetSpeed = (BASE_SPEED + (Math.random() * SPEED_VARIANCE)) * speedModifier;
  let newSpeed = racer.speed + (targetSpeed - racer.speed) * ACCELERATION;
  newSpeed *= FRICTION;

  // Update position
  const newX = racer.x + newSpeed * deltaTime;
  const newProgress = Math.min((newX / 1000) * 100, 100); // Assuming race track is 1000 units

  // Check if finished
  const finished = newProgress >= 100;

  return {
    ...racer,
    x: newX,
    speed: newSpeed,
    progress: newProgress,
    finished,
  };
};

// Simulate entire race and determine winner
export const simulateRace = (racers: SpermRacer[], duration: number = 30): {
  results: Array<{ walletAddress: string; finishTime: number; position: number }>;
  winner: string;
} => {
  let currentRacers = [...racers];
  let time = 0;
  const finishers: Array<{ walletAddress: string; finishTime: number }> = [];
  const deltaTime = 0.016; // ~60 FPS

  while (time < duration && finishers.length < racers.length) {
    currentRacers = currentRacers.map(racer => {
      if (racer.finished) return racer;
      
      const updated = updateRacerPosition(racer, deltaTime);
      
      // Check if just finished
      if (updated.finished && !racer.finished) {
        finishers.push({
          walletAddress: updated.walletAddress,
          finishTime: time,
        });
      }
      
      return updated;
    });

    time += deltaTime;
  }

  // Add any non-finishers with max time
  currentRacers.forEach(racer => {
    if (!finishers.find(f => f.walletAddress === racer.walletAddress)) {
      finishers.push({
        walletAddress: racer.walletAddress,
        finishTime: duration,
      });
    }
  });

  // Sort by finish time and assign positions
  const results = finishers
    .sort((a, b) => a.finishTime - b.finishTime)
    .map((finisher, index) => ({
      ...finisher,
      position: index + 1,
    }));

  return {
    results,
    winner: results[0].walletAddress,
  };
};

// Generate race events for replay (sample positions at intervals)
export const generateRaceEvents = (
  racers: SpermRacer[],
  duration: number = 30,
  sampleRate: number = 0.5 // Sample every 0.5 seconds
): Array<{
  participantId: string;
  eventTime: number;
  positionX: number;
  positionY: number;
  speed: number;
}> => {
  let currentRacers = [...racers];
  let time = 0;
  const events: Array<any> = [];
  const deltaTime = 0.016;
  let nextSampleTime = 0;

  while (time < duration) {
    currentRacers = currentRacers.map(racer => updateRacerPosition(racer, deltaTime));

    // Sample positions at intervals
    if (time >= nextSampleTime) {
      currentRacers.forEach(racer => {
        events.push({
          participantId: racer.id,
          eventTime: time,
          positionX: racer.x,
          positionY: racer.y,
          speed: racer.speed,
        });
      });
      nextSampleTime += sampleRate;
    }

    time += deltaTime;

    // Stop if all finished
    if (currentRacers.every(r => r.finished)) break;
  }

  return events;
};

// Calculate time until next race
export const getTimeUntilNextRace = (lastRaceTime: Date, intervalMinutes: number = 30): number => {
  const now = new Date();
  const nextRaceTime = new Date(lastRaceTime.getTime() + intervalMinutes * 60 * 1000);
  return Math.max(0, nextRaceTime.getTime() - now.getTime());
};

// Get next scheduled race time
export const getNextRaceTime = (intervalMinutes: number = 30): Date => {
  const now = new Date();
  const minutes = now.getMinutes();
  const roundedMinutes = Math.ceil(minutes / intervalMinutes) * intervalMinutes;
  const nextRace = new Date(now);
  nextRace.setMinutes(roundedMinutes, 0, 0);
  
  if (nextRace <= now) {
    nextRace.setMinutes(nextRace.getMinutes() + intervalMinutes);
  }
  
  return nextRace;
};

