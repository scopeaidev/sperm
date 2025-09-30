import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { initializeRacers, simulateRace } from '@/lib/raceEngine';

export async function POST(request: NextRequest) {
  try {
    const { raceId } = await request.json();

    if (!raceId) {
      return NextResponse.json(
        { error: 'Race ID is required' },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    // Get the race
    const { data: race, error: raceError } = await supabase
      .from('races')
      .select('*')
      .eq('id', raceId)
      .single();

    if (raceError || !race) {
      return NextResponse.json(
        { error: 'Race not found' },
        { status: 404 }
      );
    }

    if (race.status !== 'scheduled') {
      return NextResponse.json(
        { error: 'Race is not in scheduled status' },
        { status: 400 }
      );
    }

    // Get race participants
    const { data: participants, error: participantsError } = await supabase
      .from('race_participants')
      .select('*')
      .eq('race_id', raceId);

    if (participantsError || !participants || participants.length === 0) {
      return NextResponse.json(
        { error: 'No participants found for this race' },
        { status: 400 }
      );
    }

    // Update race status to in_progress
    const startTime = new Date().toISOString();
    await supabase
      .from('races')
      .update({ 
        status: 'in_progress',
        start_time: startTime
      })
      .eq('id', raceId);

    // Initialize racers and simulate race
    const walletAddresses = participants.map(p => p.wallet_address);
    const racers = initializeRacers(walletAddresses);
    const { results, winner } = simulateRace(racers);

    // Update race with results
    const endTime = new Date().toISOString();
    const raceDuration = results[0].finishTime;

    await supabase
      .from('races')
      .update({
        status: 'completed',
        end_time: endTime,
        winner_wallet_address: winner,
        race_duration_seconds: raceDuration,
      })
      .eq('id', raceId);

    // Update race participants with results
    for (const result of results) {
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

    return NextResponse.json({
      message: 'Race completed',
      race: {
        ...race,
        status: 'completed',
        winner_wallet_address: winner,
        race_duration_seconds: raceDuration,
      },
      results,
    });

  } catch (error) {
    console.error('Error starting race:', error);
    return NextResponse.json(
      { error: 'Failed to start race' },
      { status: 500 }
    );
  }
}

