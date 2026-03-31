import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.json({ valid: false, error: 'No session_id provided' }, { status: 400 });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription'],
    });

    if (session.payment_status === 'paid' || session.status === 'complete') {
      return NextResponse.json({
        valid: true,
        email: session.customer_email ?? session.customer_details?.email ?? '',
        customerId: session.customer as string,
      });
    }

    return NextResponse.json({ valid: false, error: 'Payment not completed' }, { status: 402 });
  } catch (err) {
    console.error('[verify-session]', err);
    return NextResponse.json({ valid: false, error: 'Invalid session' }, { status: 400 });
  }
}
