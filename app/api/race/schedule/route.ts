import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { getNextRaceTime } from '@/lib/raceEngine';

export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const intervalMinutes = parseInt(process.env.RACE_INTERVAL_MINUTES || '30');

    // Get the next race time
    const nextRaceTime = getNextRaceTime(intervalMinutes);

    // Check if a race is already scheduled for this time
    const { data: existingRace } = await supabase
      .from('races')
      .select('*')
      .eq('scheduled_time', nextRaceTime.toISOString())
      .single();

    if (existingRace) {
      return NextResponse.json({
        message: 'Race already scheduled for this time',
        race: existingRace,
      });
    }

    // Get the next race number
    const { data: raceNumberData } = await supabase
      .rpc('get_next_race_number');

    const raceNumber = raceNumberData || 1;

    // Create new race
    const { data: newRace, error: createError } = await supabase
      .from('races')
      .insert({
        race_number: raceNumber,
        scheduled_time: nextRaceTime.toISOString(),
        status: 'scheduled',
        total_participants: 0,
      })
      .select()
      .single();

    if (createError) throw createError;

    return NextResponse.json({
      message: 'Race scheduled successfully',
      race: newRace,
    });

  } catch (error) {
    console.error('Error scheduling race:', error);
    return NextResponse.json(
      { error: 'Failed to schedule race' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = getServiceSupabase();

    // Get all upcoming scheduled races
    const { data: races, error } = await supabase
      .from('races')
      .select('*')
      .eq('status', 'scheduled')
      .order('scheduled_time', { ascending: true });

    if (error) throw error;

    return NextResponse.json({
      races: races || [],
    });

  } catch (error) {
    console.error('Error fetching scheduled races:', error);
    return NextResponse.json(
      { error: 'Failed to fetch scheduled races' },
      { status: 500 }
    );
  }
}

