import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
  typescript: true,
});

/** $9/mo plan details — used inline so no pre-created Price ID needed */
export const PLAN = {
  name: 'ChapterAI Pro',
  description: 'Unlimited YouTube chapter generation',
  amount: 900,        // $9.00 in cents
  currency: 'usd',
  interval: 'month' as const,
};
