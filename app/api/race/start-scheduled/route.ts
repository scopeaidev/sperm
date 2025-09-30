import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { initializeRacers, simulateRace } from '@/lib/raceEngine';
import { getTokenHoldersSnapshot } from '@/lib/solana';
import { generateSpermColor } from '@/lib/raceEngine';

/**
 * API endpoint to automatically start scheduled races that are due
 * This can be called by a cron job every few minutes
 * It will automatically snapshot token holders before starting the race
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceSupabase();

    // Get all scheduled races that should have started
    const now = new Date().toISOString();
    const { data: races, error: racesError } = await supabase
      .from('races')
      .select('*')
      .eq('status', 'scheduled')
      .lte('scheduled_time', now)
      .order('scheduled_time', { ascending: true });

    if (racesError) throw racesError;

    if (!races || races.length === 0) {
      return NextResponse.json({
        message: 'No races to start',
        started: 0,
      });
    }

    const results = [];

    // Start each race
    for (const race of races) {
      try {
        console.log(`Processing race #${race.race_number}`);

        // First, take a snapshot of token holders and register them
        console.log('Taking snapshot of token holders...');
        const snapshot = await getTokenHoldersSnapshot();

        if (snapshot.holders.length === 0) {
          console.log(`No token holders found for race ${race.id}`);
          await supabase
            .from('races')
            .update({ status: 'cancelled' })
            .eq('id', race.id);
          continue;
        }

        console.log(`Found ${snapshot.totalHolders} token holders`);

        // Register all token holders for this race
        let laneNumber = 1;
        const registrations = [];

        for (const holder of snapshot.holders) {
          try {
            // Get or create participant
            let { data: participant } = await supabase
              .from('participants')
              .select('*')
              .eq('wallet_address', holder.address)
              .single();

            if (!participant) {
              const { data: newParticipant } = await supabase
                .from('participants')
                .insert({
                  wallet_address: holder.address,
                  token_balance: holder.balance,
                })
                .select()
                .single();
              participant = newParticipant;
            } else {
              await supabase
                .from('participants')
                .update({ token_balance: holder.balance })
                .eq('id', participant.id);
            }

            if (!participant) continue;

            // Check if already registered
            const { data: existingReg } = await supabase
              .from('race_participants')
              .select('*')
              .eq('race_id', race.id)
              .eq('participant_id', participant.id)
              .single();

            if (!existingReg) {
              const { data: registration } = await supabase
                .from('race_participants')
                .insert({
                  race_id: race.id,
                  participant_id: participant.id,
                  wallet_address: holder.address,
                  sperm_color: generateSpermColor(),
                  lane_number: laneNumber++,
                })
                .select()
                .single();

              if (registration) {
                registrations.push(registration);
                await supabase
                  .from('participants')
                  .update({
                    total_races_entered: participant.total_races_entered + 1
                  })
                  .eq('id', participant.id);
              }
            } else {
              registrations.push(existingReg);
            }
          } catch (error) {
            console.error(`Error registering holder ${holder.address}:`, error);
          }
        }

        console.log(`Registered ${registrations.length} participants`);

        // Get race participants
        const { data: participants, error: participantsError } = await supabase
          .from('race_participants')
          .select('*')
          .eq('race_id', race.id);

        if (participantsError || !participants || participants.length === 0) {
          console.log(`No participants for race ${race.id} after snapshot`);
          await supabase
            .from('races')
            .update({ status: 'cancelled' })
            .eq('id', race.id);
          continue;
        }

        // Update race status to in_progress
        const startTime = new Date().toISOString();
        await supabase
          .from('races')
          .update({ 
            status: 'in_progress',
            start_time: startTime
          })
          .eq('id', race.id);

        // Initialize racers and simulate race
        const walletAddresses = participants.map(p => p.wallet_address);
        const racers = initializeRacers(walletAddresses);
        const { results: raceResults, winner } = simulateRace(racers);

        // Update race with results
        const endTime = new Date().toISOString();
        const raceDuration = raceResults[0].finishTime;

        await supabase
          .from('races')
          .update({
            status: 'completed',
            end_time: endTime,
            winner_wallet_address: winner,
            race_duration_seconds: raceDuration,
          })
          .eq('id', race.id);

        // Update race participants with results
        for (const result of raceResults) {
          const participant = participants.find(p => p.wallet_address === result.walletAddress);
          if (participant) {
            await supabase
              .from('race_participants')
              .update({
                position: result.position,
                finish_time: result.finishTime,
              })
              .eq('id', participant.id);
          }
        }

        // Update winner's stats
        const winnerParticipant = participants.find(p => p.wallet_address === winner);
        if (winnerParticipant) {
          const { data: participantData } = await supabase
            .from('participants')
            .select('total_wins')
            .eq('id', winnerParticipant.participant_id)
            .single();

          if (participantData) {
            await supabase
              .from('participants')
              .update({
                total_wins: participantData.total_wins + 1,
              })
              .eq('id', winnerParticipant.participant_id);
          }
        }

        results.push({
          raceId: race.id,
          raceNumber: race.race_number,
          winner,
          participants: participants.length,
        });

        console.log(`✓ Completed race #${race.race_number} - Winner: ${winner}`);

      } catch (error) {
        console.error(`Error starting race ${race.id}:`, error);
      }
    }

    return NextResponse.json({
      message: `Started ${results.length} race(s)`,
      started: results.length,
      results,
    });

  } catch (error) {
    console.error('Error in start-scheduled:', error);
    return NextResponse.json(
      { error: 'Failed to start scheduled races' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // Allow GET requests for easier cron job setup
  return POST(request);
}

