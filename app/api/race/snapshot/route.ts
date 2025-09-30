import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { getTokenHoldersSnapshot } from '@/lib/solana';
import { generateSpermColor } from '@/lib/raceEngine';

/**
 * Take a snapshot of all token holders and register them for the next race
 * This should be called right before a race starts
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceSupabase();

    // Get the next scheduled race
    const { data: nextRace, error: raceError } = await supabase
      .from('races')
      .select('*')
      .eq('status', 'scheduled')
      .order('scheduled_time', { ascending: true })
      .limit(1)
      .single();

    if (raceError || !nextRace) {
      return NextResponse.json(
        { error: 'No upcoming race found. Please schedule a race first.' },
        { status: 404 }
      );
    }

    console.log(`Taking snapshot for race #${nextRace.race_number}`);

    // Get snapshot of all token holders
    const snapshot = await getTokenHoldersSnapshot();

    if (snapshot.holders.length === 0) {
      return NextResponse.json(
        { error: 'No token holders found with minimum balance' },
        { status: 400 }
      );
    }

    console.log(`Found ${snapshot.totalHolders} token holders`);

    // Register each holder for the race
    const registrations = [];
    let laneNumber = 1;

    for (const holder of snapshot.holders) {
      try {
        // Get or create participant
        let { data: participant, error: participantError } = await supabase
          .from('participants')
          .select('*')
          .eq('wallet_address', holder.address)
          .single();

        if (participantError && participantError.code !== 'PGRST116') {
          console.error('Error fetching participant:', participantError);
          continue;
        }

        if (!participant) {
          // Create new participant
          const { data: newParticipant, error: createError } = await supabase
            .from('participants')
            .insert({
              wallet_address: holder.address,
              token_balance: holder.balance,
            })
            .select()
            .single();

          if (createError) {
            console.error('Error creating participant:', createError);
            continue;
          }
          participant = newParticipant;
        } else {
          // Update token balance
          await supabase
            .from('participants')
            .update({ token_balance: holder.balance })
            .eq('id', participant.id);
        }

        // Check if already registered
        const { data: existingRegistration } = await supabase
          .from('race_participants')
          .select('*')
          .eq('race_id', nextRace.id)
          .eq('participant_id', participant.id)
          .single();

        if (existingRegistration) {
          console.log(`Holder ${holder.address} already registered`);
          registrations.push(existingRegistration);
          continue;
        }

        // Register for the race
        const { data: registration, error: registrationError } = await supabase
          .from('race_participants')
          .insert({
            race_id: nextRace.id,
            participant_id: participant.id,
            wallet_address: holder.address,
            sperm_color: generateSpermColor(),
            lane_number: laneNumber++,
          })
          .select()
          .single();

        if (registrationError) {
          console.error('Error registering participant:', registrationError);
          continue;
        }

        // Update participant's total races entered
        await supabase
          .from('participants')
          .update({ 
            total_races_entered: participant.total_races_entered + 1 
          })
          .eq('id', participant.id);

        registrations.push(registration);
        console.log(`Registered holder ${holder.address} with balance ${holder.balance}`);

      } catch (error) {
        console.error(`Error processing holder ${holder.address}:`, error);
      }
    }

    // Update race participant count
    await supabase
      .from('races')
      .update({ total_participants: registrations.length })
      .eq('id', nextRace.id);

    return NextResponse.json({
      message: 'Snapshot taken and participants registered',
      race: {
        id: nextRace.id,
        race_number: nextRace.race_number,
        scheduled_time: nextRace.scheduled_time,
      },
      snapshot: {
        timestamp: snapshot.timestamp,
        total_holders: snapshot.totalHolders,
        registered: registrations.length,
      },
      participants: registrations.map(r => ({
        wallet_address: r.wallet_address,
        lane_number: r.lane_number,
        sperm_color: r.sperm_color,
      })),
    });

  } catch (error) {
    console.error('Error taking snapshot:', error);
    return NextResponse.json(
      { 
        error: 'Failed to take snapshot',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // Allow GET for easier testing
  return POST(request);
}

