import { Checkout } from '@polar-sh/nextjs';

export const GET = Checkout({
  accessToken: process.env.POLAR_ACCESS_TOKEN || '',
  successUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/?bid_success=true&provider=polar&checkout_id={CHECKOUT_ID}`,
  returnUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  server: process.env.POLAR_SERVER === 'production' ? 'production' : 'sandbox',
});
