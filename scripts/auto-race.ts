/**
 * Automated Race Scheduler and Starter
 * 
 * This script can be run as a cron job to:
 * 1. Schedule upcoming races
 * 2. Start races that are due to begin
 * 
 * Usage:
 *   ts-node scripts/auto-race.ts schedule
 *   ts-node scripts/auto-race.ts start
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

async function scheduleRace() {
  try {
    console.log('Scheduling new race...');
    const response = await fetch(`${API_BASE_URL}/api/race/schedule`, {
      method: 'POST',
    });

    if (response.ok) {
      const data = await response.json();
      console.log('✓ Race scheduled:', data.race);
    } else {
      const error = await response.json();
      console.error('✗ Failed to schedule race:', error);
    }
  } catch (error) {
    console.error('✗ Error scheduling race:', error);
  }
}

async function startScheduledRaces() {
  try {
    console.log('Checking for races to start...');
    
    // Get current race
    const response = await fetch(`${API_BASE_URL}/api/race/current`);
    if (!response.ok) {
      console.log('No races found');
      return;
    }

    const data = await response.json();
    const race = data.race;

    if (race.status !== 'scheduled') {
      console.log('No scheduled races ready to start');
      return;
    }

    // Check if it's time to start
    const scheduledTime = new Date(race.scheduled_time);
    const now = new Date();

    if (now >= scheduledTime) {
      console.log(`Starting race #${race.race_number}...`);
      
      const startResponse = await fetch(`${API_BASE_URL}/api/race/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raceId: race.id }),
      });

      if (startResponse.ok) {
        const result = await startResponse.json();
        console.log('✓ Race completed!');
        console.log(`  Winner: ${result.race.winner_wallet_address}`);
        console.log(`  Duration: ${result.race.race_duration_seconds}s`);
        console.log(`  Participants: ${result.results.length}`);
      } else {
        const error = await startResponse.json();
        console.error('✗ Failed to start race:', error);
      }
    } else {
      const timeUntil = Math.round((scheduledTime.getTime() - now.getTime()) / 1000);
      console.log(`Race #${race.race_number} starts in ${timeUntil} seconds`);
    }
  } catch (error) {
    console.error('✗ Error starting race:', error);
  }
}

// Main execution
const command = process.argv[2];

if (command === 'schedule') {
  scheduleRace();
} else if (command === 'start') {
  startScheduledRaces();
} else {
  console.log('Usage: ts-node scripts/auto-race.ts [schedule|start]');
  console.log('  schedule - Schedule a new race');
  console.log('  start    - Start any scheduled races that are due');
}

