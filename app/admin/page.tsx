'use client';

import { useState } from 'react';

export default function AdminPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleScheduleRace = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/race/schedule', {
        method: 'POST',
      });
      const data = await response.json();
      if (response.ok) {
        setMessage(`✓ Race scheduled: #${data.race.race_number} at ${new Date(data.race.scheduled_time).toLocaleString()}`);
      } else {
        setMessage(`✗ Error: ${data.error || 'Failed to schedule race'}`);
      }
    } catch (error) {
      setMessage(`✗ Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleStartScheduled = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/race/start-scheduled', {
        method: 'POST',
      });
      const data = await response.json();
      if (response.ok) {
        if (data.started === 0) {
          setMessage('ℹ No races to start');
        } else {
          setMessage(`✓ Started ${data.started} race(s)\n${JSON.stringify(data.results, null, 2)}`);
        }
      } else {
        setMessage(`✗ Error: ${data.error || 'Failed to start races'}`);
      }
    } catch (error) {
      setMessage(`✗ Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleViewScheduled = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/race/schedule');
      const data = await response.json();
      if (response.ok) {
        if (data.races.length === 0) {
          setMessage('ℹ No scheduled races');
        } else {
          setMessage(`Scheduled Races:\n${JSON.stringify(data.races, null, 2)}`);
        }
      } else {
        setMessage(`✗ Error: ${data.error || 'Failed to fetch races'}`);
      }
    } catch (error) {
      setMessage(`✗ Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSnapshot = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/race/snapshot', {
        method: 'POST',
      });
      const data = await response.json();
      if (response.ok) {
        setMessage(`✓ Snapshot taken!\n\nRace: #${data.race.race_number}\nToken Holders Found: ${data.snapshot.total_holders}\nRegistered: ${data.snapshot.registered}\n\nParticipants:\n${JSON.stringify(data.participants, null, 2)}`);
      } else {
        setMessage(`✗ Error: ${data.error || 'Failed to take snapshot'}\n${data.details || ''}`);
      }
    } catch (error) {
      setMessage(`✗ Error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-candy-gradient">
      <div className="max-w-4xl mx-auto p-8">
        <h1 className="text-4xl font-black mb-8 text-candy-bold text-candy-black text-candy-glow">
          🔧 ADMIN PANEL
        </h1>

        <div className="candy-card p-6 mb-6 shadow-candy-medium">
          <h2 className="text-2xl candy-title mb-4">RACE MANAGEMENT</h2>
          
          <div className="space-y-4">
            <div>
              <button
                onClick={handleScheduleRace}
                disabled={loading}
                className="w-full candy-button disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'PROCESSING...' : 'SCHEDULE NEW RACE'}
              </button>
              <p className="text-sm text-candy-black mt-2 font-bold">
                Creates a new race scheduled for the next interval (default: 30 minutes)
              </p>
            </div>

            <div>
              <button
                onClick={handleStartScheduled}
                disabled={loading}
                className="w-full candy-button-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'PROCESSING...' : 'START SCHEDULED RACES (AUTO-SNAPSHOT)'}
              </button>
              <p className="text-sm text-candy-black mt-2 font-bold">
                Automatically takes a snapshot of all token holders and starts the race
              </p>
            </div>

            <div>
              <button
                onClick={handleViewScheduled}
                disabled={loading}
                className="w-full candy-pill disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'PROCESSING...' : 'VIEW SCHEDULED RACES'}
              </button>
              <p className="text-sm text-candy-black mt-2 font-bold">
                Shows all upcoming scheduled races
              </p>
            </div>
          </div>
        </div>

        {message && (
          <div className="candy-card p-6 shadow-candy-medium">
            <h3 className="text-xl candy-title mb-2">RESULT:</h3>
            <pre className="text-sm text-candy-black font-bold whitespace-pre-wrap overflow-x-auto">
              {message}
            </pre>
          </div>
        )}

        <div className="mt-8 bg-candy-yellow/20 border-2 border-candy-yellow rounded-candy p-6">
          <h3 className="text-xl candy-title mb-2 text-candy-black">⚠️ HOW IT WORKS</h3>
          <ul className="list-disc list-inside space-y-2 text-sm text-candy-black font-bold">
            <li><strong>Schedule a race</strong> - Creates a race scheduled for the next 30-minute interval</li>
            <li><strong>Automatic snapshot</strong> - Right before the race starts, the system queries the blockchain for ALL wallet addresses holding your token</li>
            <li><strong>Auto-registration</strong> - All token holders are automatically entered into the race (no user action needed)</li>
            <li><strong>Race starts</strong> - The race simulation runs and determines a winner</li>
            <li><strong>Automation</strong> - Set up cron jobs to fully automate the process</li>
          </ul>
        </div>

        <div className="mt-8 bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
          <h3 className="text-xl font-bold mb-4">Automation Setup</h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-purple-400 mb-2">Option 1: Vercel Cron (Recommended)</h4>
              <p className="text-sm text-gray-300 mb-2">Add to vercel.json:</p>
              <pre className="bg-black/50 p-4 rounded text-xs overflow-x-auto">
{`{
  "crons": [
    {
      "path": "/api/race/schedule",
      "schedule": "*/30 * * * *"
    },
    {
      "path": "/api/race/start-scheduled",
      "schedule": "*/5 * * * *"
    }
  ]
}`}
              </pre>
            </div>

            <div>
              <h4 className="font-bold text-purple-400 mb-2">Option 2: External Cron Service</h4>
              <p className="text-sm text-gray-300 mb-2">Use cron-job.org or similar to call:</p>
              <ul className="text-xs space-y-1 text-gray-400">
                <li>• POST https://yourdomain.com/api/race/schedule (every 30 min)</li>
                <li>• POST https://yourdomain.com/api/race/start-scheduled (every 5 min)</li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-purple-400 mb-2">Option 3: Manual Script</h4>
              <p className="text-sm text-gray-300 mb-2">Run locally with crontab:</p>
              <pre className="bg-black/50 p-4 rounded text-xs overflow-x-auto">
{`*/30 * * * * curl -X POST http://localhost:3000/api/race/schedule
*/5 * * * * curl -X POST http://localhost:3000/api/race/start-scheduled`}
              </pre>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <a
            href="/"
            className="inline-block px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-bold transition-all"
          >
            ← Back to Race Game
          </a>
        </div>
      </div>
    </div>
  );
}

