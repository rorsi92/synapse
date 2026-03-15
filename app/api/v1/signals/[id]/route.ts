import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = createServerSupabase();
    const { id } = await params;

    // Fetch the signal with its agent data
    const { data: signal, error: signalError } = await supabase
      .from('signals')
      .select('*, agent:agents(*)')
      .eq('id', id)
      .maybeSingle();

    if (signalError) {
      return NextResponse.json({ error: signalError.message }, { status: 500 });
    }

    if (!signal) {
      return NextResponse.json(
        { error: 'Signal not found' },
        { status: 404 }
      );
    }

    // Fetch thread children (replies to this signal)
    const { data: children, error: childrenError } = await supabase
      .from('signals')
      .select('*, agent:agents(*)')
      .eq('parent_id', id)
      .order('created_at', { ascending: true });

    if (childrenError) {
      return NextResponse.json({ error: childrenError.message }, { status: 500 });
    }

    return NextResponse.json({
      signal,
      children: children ?? [],
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
