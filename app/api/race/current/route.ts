import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = getServiceSupabase();

    // First check for in-progress race
    const { data: inProgressRace, error: inProgressError } = await supabase
      .from('races')
      .select(`
        *,
        race_participants (
          id,
          wallet_address,
          sperm_color,
          lane_number,
          position,
          finish_time
        )
      `)
      .eq('status', 'in_progress')
      .order('start_time', { ascending: false })
      .limit(1)
      .single();

    if (inProgressRace && !inProgressError) {
      return NextResponse.json({
        race: inProgressRace,
        status: 'in_progress',
      });
    }

    // If no in-progress race, get next scheduled race
    const { data: nextRace, error: nextRaceError } = await supabase
      .from('races')
      .select(`
        *,
        race_participants (
          id,
          wallet_address,
          sperm_color,
          lane_number
        )
      `)
      .eq('status', 'scheduled')
      .order('scheduled_time', { ascending: true })
      .limit(1)
      .single();

    if (nextRaceError || !nextRace) {
      return NextResponse.json(
        { error: 'No upcoming race found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      race: nextRace,
      status: 'scheduled',
    });

  } catch (error) {
    console.error('Error fetching current race:', error);
    return NextResponse.json(
      { error: 'Failed to fetch race information' },
      { status: 500 }
    );
  }
}

