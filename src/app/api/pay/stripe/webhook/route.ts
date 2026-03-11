import { stripe } from "@/lib/stripe";
import { markPaymentPaid, getPaymentById } from "@/lib/store";
import { markSubscriptionPaid } from "@/lib/subscription";
import { getConnectAccountId } from "@/lib/connect";
import { calculatePaymentSplit } from "@/lib/subscription";
import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!stripe || !signature) {
    return NextResponse.json(
      { message: "Stripe not configured" },
      { status: 400 }
    );
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("⚠️  STRIPE_WEBHOOK_SECRET not set");
    return NextResponse.json(
      { message: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      webhookSecret
    );

    // Handle the checkout.session.completed event
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const type = session.metadata?.type;

      if (type === "subscription") {
        // Handle subscription payment
        const subscriptionId = session.metadata?.subscriptionId;
        if (subscriptionId) {
          console.log(`✓ Subscription paid: ${subscriptionId}`);
          markSubscriptionPaid(subscriptionId, session.payment_intent as string);
        }
      } else {
        // Handle booking payment - with automatic transfer to owner
        const paymentId = session.metadata?.paymentId;
        if (paymentId) {
          console.log(`✓ Booking payment completed: ${paymentId}`);

          // Mark payment as paid
          markPaymentPaid(paymentId);

          // Get payment details
          const payment = getPaymentById(paymentId);
          if (!payment) {
            console.error(`Payment ${paymentId} not found`);
            return NextResponse.json({ received: true });
          }

          // Get owner's Connect account
          const connectAccountId = getConnectAccountId(payment.owner_id);
          
          if (connectAccountId) {
            // Calculate split
            const split = calculatePaymentSplit(payment.total_usd);
            
            // Transfer owner's share to their connected account
            try {
              const transfer = await stripe.transfers.create({
                amount: Math.round(split.ownerPayout * 100), // Convert to cents
                currency: "usd",
                destination: connectAccountId,
                description: `Booking payout for payment ${paymentId}`,
                metadata: {
                  paymentId: paymentId,
                  bookingId: payment.booking_id,
                },
              });

              console.log(`✓ Transferred $${split.ownerPayout} to owner ${payment.owner_id}`);
            } catch (error) {
              console.error(`Failed to transfer funds to owner:`, error);
              // Payment is still marked as paid, but transfer failed
              // You may want to add a "payout_status" field to track this
            }
          } else {
            console.warn(`Owner ${payment.owner_id} has no Connect account - manual payout required`);
          }
        } else {
          console.warn("⚠️  No paymentId in session metadata");
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { message: `Webhook Error: ${error.message}` },
      { status: 400 }
    );
  }
}
