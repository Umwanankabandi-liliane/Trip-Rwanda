# Stripe Integration Setup Guide

This guide will help you set up Stripe payment processing for TripRwanda.

## Step 1: Create Stripe Account

1. Go to https://dashboard.stripe.com/register
2. Sign up for a Stripe account
3. Complete your account setup

## Step 2: Get Your API Keys

### Test Mode (Development)

1. Go to https://dashboard.stripe.com/test/apikeys
2. Copy your **Publishable key** (starts with `pk_test_`)
3. Click "Reveal test key" for your **Secret key** (starts with `sk_test_`)
4. Add these to your `.env.local`:

```env
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
```

### Production Mode

⚠️ Only use these when deploying to production:

1. Go to https://dashboard.stripe.com/apikeys (without /test/)
2. Get your live keys (start with `pk_live_` and `sk_live_`)
3. Add to your production environment variables

## Step 3: Configure Webhooks (For Production)

Webhooks notify your app when payments complete. Required for production, optional for local testing.

### Local Development with ngrok

1. Install ngrok: https://ngrok.com/download
2. Start your dev server: `npm run dev`
3. In another terminal: `ngrok http 3000`
4. Copy the ngrok URL (e.g., `https://abc123.ngrok.io`)
5. Go to https://dashboard.stripe.com/test/webhooks
6. Click "Add endpoint"
7. Enter: `https://abc123.ngrok.io/api/pay/stripe/webhook`
8. Select events to listen to: **checkout.session.completed**
9. Copy the "Signing secret" (starts with `whsec_`)
10. Add to `.env.local`:

```env
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### Production Deployment

1. Deploy your app (e.g., to Vercel)
2. Go to https://dashboard.stripe.com/webhooks
3. Add endpoint: `https://your-domain.com/api/pay/stripe/webhook`
4. Select event: **checkout.session.completed**
5. Copy the signing secret
6. Add to your production environment variables

## Step 4: Enable Stripe Connect (Automatic Payouts)

Stripe Connect allows automatic payouts to property owners (85% of booking) while you keep 15% commission.

### Enable Connect in Your Stripe Account

1. Go to https://dashboard.stripe.com/settings/connect
2. Click **Get started with Connect**
3. Choose **Platform or marketplace** (you facilitate payments between buyers and sellers)
4. Fill out your business information
5. Complete any required verification steps

### Configure Connect Settings

1. Go to Connect → Settings
2. Under **Branding**, upload your logo and select brand colors
3. Under **Customer experience**, configure:
   - Statement descriptor: `TRIPRWANDA`
   - Support email/phone
4. Review payout settings (automatic daily is recommended)

### How It Works

When a property owner signs up:

1. They click "Connect Bank Account" on their dashboard
2. System creates a Stripe Express account for them
3. They're redirected to Stripe's onboarding flow
4. They connect their bank/Mobile Money account
5. Once verified, they can receive automatic payouts

When a guest books:

1. Guest pays $100 (example) → Goes to YOUR Stripe account
2. System automatically transfers $85 to owner's connected account
3. Your $15 stays in your account (commission)
4. All happens instantly via webhook

### Test Connect Integration

**Test Mode:**

1. Sign up as a property owner (use test email)
2. Click "Connect Bank Account" button
3. Complete Stripe onboarding (use test bank account)
4. Stripe provides fill_form_automatically option in test mode
5. Make a test booking
6. Check Stripe Dashboard → Connect → Transfers
7. You'll see the 85% transfer to the connected account

**Connected Account Test Details:**

Stripe test mode accepts any valid-looking bank details. Use:
- Routing number: `110000000`
- Account number: `000123456789`
- Name: Any name

## Step 5: Test the Integration

### Test Stripe Payments

Stripe provides test card numbers:

- **Success:** `4242 4242 4242 4242`
- **Decline:** `4000 0000 0000 0002`
- **3D Secure:** `4000 0025 0000 3155`

Use any future expiry date, any 3-digit CVC, and any ZIP code.

### Testing Flow

1. Browse to `/listings` 
2. Click on a listing
3. Fill out booking form with your name and dates
4. Click "Confirm booking"
5. On checkout page, click "Pay with Stripe"
6. Enter test card: `4242 4242 4242 4242`
7. Complete payment
8. You'll be redirected back with success message

## Step 5: Verify Payment

After successful payment:

1. Check your Stripe Dashboard → Payments
2. You should see the test payment
3. The booking status in your app should show as "paid"

## Fallback Behavior

If Stripe keys are not configured:

- The app automatically falls back to **mock payment mode**
- Users see "Pay now (Mock payment)" button instead
- Payments are marked as paid immediately (for testing only)
- A warning is shown: "Demo payment mode (Stripe not configured)"

## Switching Between Mock and Stripe

**Use Mock (no Stripe):**
```env
# Comment out or remove Stripe keys
# STRIPE_SECRET_KEY=
# STRIPE_PUBLISHABLE_KEY=
```

**Use Stripe:**
```env
# Add valid Stripe keys
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

Restart your dev server after changing environment variables.

## Going Live

Before deploying to production:

- [ ] Get live Stripe API keys (not test keys)
- [ ] Enable Stripe Connect for your account
- [ ] Set up production webhook endpoint
- [ ] Configure `NEXT_PUBLIC_APP_URL` to your production domain
- [ ] Test with real card in Stripe test mode first
- [ ] Verify first Connect onboarding works end-to-end
- [ ] Test automatic transfer with small booking
- [ ] Enable Stripe live mode in your dashboard
- [ ] Monitor Stripe Dashboard for transfers and payouts

## Revenue Breakdown

With automatic payouts enabled:

**For each $100 booking:**
- Property owner receives: **$85** (automatic transfer)
- Platform keeps: **$15** (stays in your account)
- Payment processing fee: ~$3 (paid by you from the $15)
- Your net profit: ~$12 per $100 booking

**Plus subscription revenue:**
- $10/month from each property owner
- Net after Stripe fees: ~$9.70/month per owner

**Example with 50 properties:**
- Monthly subscription: $500 ($10 × 50 owners)
- Booking commissions: $15 per booking
- If each property averages 4 bookings/month × $100 = $3,000 in commissions
- **Total monthly revenue: ~$3,500**

## Security Best Practices

✅ **Do:**
- Keep API keys in environment variables
- Never commit `.env.local` to git
- Use webhook signatures to verify events
- Test with Stripe test mode first
- Monitor failed payments in dashboard

❌ **Don't:**
- Expose secret keys in client-side code
- Use test keys in production
- Skip webhook signature verification
- Ignore failed webhook deliveries

### Owner not receiving automatic payout

- Verify owner completed Stripe Connect onboarding
- Check Connected accounts in Stripe Dashboard
- Verify account is active and charges_enabled = true
- Check Transfers in Stripe Dashboard for transfer status
- Ensure webhook successfully processed payment
- Check server logs for transfer errors

### "Connect account not found" error

- Owner needs to click "Connect Bank Account" on dashboard
- If they started but didn't finish, they need to retry onboarding
- Check database: `SELECT stripe_account_id FROM users WHERE id = 'owner_id'`
- If NULL, onboarding wasn't completed

## Troubleshooting

### "Stripe not configured" error

- Check that `STRIPE_SECRET_KEY` is set in `.env.local`
- Restart your dev server after adding keys
- Verify the key starts with `sk_test_` or `sk_live_`

### Webhook not receiving events

- Verify webhook URL is correct (include `/api/pay/stripe/webhook`)
- Check ngrok is running (for local dev)
- Verify `STRIPE_WEBHOOK_SECRET` is set
- Check Stripe Dashboard → Webhooks → Logs for failures

### Payment succeeds but booking not marked paid

- Check webhook is configured
- Verify `STRIPE_WEBHOOK_SECRET` matches webhook in Stripe
- Check server logs for webhook errors
- Ensure `metadata.paymentId` is being sent

## Additional Resources

- [Stripe Testing Guide](https://docs.stripe.com/testing)
- [Stripe Webhooks](https://docs.stripe.com/webhooks)
- [Stripe Checkout](https://docs.stripe.com/payments/checkout)
- [Stripe Dashboard](https://dashboard.stripe.com)

## Support

If you encounter issues:
1. Check Stripe Dashboard → Developers → Logs
2. Check your server console for errors
3. Review Stripe API documentation
4. Test with Stripe's test cards first
