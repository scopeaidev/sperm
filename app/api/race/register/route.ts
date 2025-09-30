import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { verifyTokenHolder, checkTokenBalance } from '@/lib/solana';
import { generateSpermColor } from '@/lib/raceEngine';

export async function POST(request: NextRequest) {
  try {
    const { walletAddress } = await request.json();

    if (!walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Verify wallet holds the required token
    const isTokenHolder = await verifyTokenHolder(walletAddress);
    if (!isTokenHolder) {
      return NextResponse.json(
        { error: 'Wallet does not hold the required token amount' },
        { status: 403 }
      );
    }

    const supabase = getServiceSupabase();

    // Get or create participant
    let { data: participant, error: participantError } = await supabase
      .from('participants')
      .select('*')
      .eq('wallet_address', walletAddress)
      .single();

    if (participantError && participantError.code !== 'PGRST116') {
      throw participantError;
    }

    if (!participant) {
      // Create new participant
      const tokenBalance = await checkTokenBalance(walletAddress);
      const { data: newParticipant, error: createError } = await supabase
        .from('participants')
        .insert({
          wallet_address: walletAddress,
          token_balance: tokenBalance,
        })
        .select()
        .single();

      if (createError) throw createError;
      participant = newParticipant;
    } else {
      // Update token balance
      const tokenBalance = await checkTokenBalance(walletAddress);
      await supabase
        .from('participants')
        .update({ token_balance: tokenBalance })
        .eq('id', participant.id);
    }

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
        { error: 'No upcoming race found' },
        { status: 404 }
      );
    }

    // Check if already registered
    const { data: existingRegistration } = await supabase
      .from('race_participants')
      .select('*')
      .eq('race_id', nextRace.id)
      .eq('participant_id', participant.id)
      .single();

    if (existingRegistration) {
      return NextResponse.json(
        { 
          message: 'Already registered for this race',
          race: nextRace,
          registration: existingRegistration
        },
        { status: 200 }
      );
    }

    // Get current participant count for lane assignment
    const { count } = await supabase
      .from('race_participants')
      .select('*', { count: 'exact', head: true })
      .eq('race_id', nextRace.id);

    // Register for the race
    const { data: registration, error: registrationError } = await supabase
      .from('race_participants')
      .insert({
        race_id: nextRace.id,
        participant_id: participant.id,
        wallet_address: walletAddress,
        sperm_color: generateSpermColor(),
        lane_number: (count || 0) + 1,
      })
      .select()
      .single();

    if (registrationError) throw registrationError;

    // Update race participant count
    await supabase
      .from('races')
      .update({ total_participants: (count || 0) + 1 })
      .eq('id', nextRace.id);

    // Update participant's total races entered
    await supabase
      .from('participants')
      .update({ 
        total_races_entered: participant.total_races_entered + 1 
      })
      .eq('id', participant.id);

    return NextResponse.json({
      message: 'Successfully registered for race',
      race: nextRace,
      registration,
    });

  } catch (error) {
    console.error('Error registering for race:', error);
    return NextResponse.json(
      { error: 'Failed to register for race' },
      { status: 500 }
    );
  }
}

