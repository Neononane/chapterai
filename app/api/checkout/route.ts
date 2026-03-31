import { NextRequest, NextResponse } from 'next/server';
import { stripe, PLAN } from '@/lib/stripe';

export async function POST(req: NextRequest) {
  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: PLAN.currency,
            unit_amount: PLAN.amount,
            recurring: { interval: PLAN.interval },
            product_data: {
              name: PLAN.name,
              description: PLAN.description,
              images: [],
            },
          },
        },
      ],
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?cancelled=true`,
      metadata: {
        source: 'chapterai_landing',
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('[checkout] Stripe error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
