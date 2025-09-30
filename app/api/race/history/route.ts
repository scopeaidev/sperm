import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = getServiceSupabase();
    const { searchParams } = new URL(request.url);
    const walletAddress = searchParams.get('wallet');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (walletAddress) {
      // Get race history for specific wallet
      const { data: participant } = await supabase
        .from('participants')
        .select('id')
        .eq('wallet_address', walletAddress)
        .single();

      if (!participant) {
        return NextResponse.json({
          races: [],
        });
      }

      const { data: raceParticipations, error } = await supabase
        .from('race_participants')
        .select(`
          *,
          races (*)
        `)
        .eq('participant_id', participant.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return NextResponse.json({
        races: raceParticipations || [],
      });
    } else {
      // Get all completed races
      const { data: races, error } = await supabase
        .from('races')
        .select(`
          *,
          race_participants (
            wallet_address,
            position,
            finish_time,
            sperm_color
          )
        `)
        .eq('status', 'completed')
        .order('end_time', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return NextResponse.json({
        races: races || [],
      });
    }

  } catch (error) {
    console.error('Error fetching race history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch race history' },
      { status: 500 }
    );
  }
}

