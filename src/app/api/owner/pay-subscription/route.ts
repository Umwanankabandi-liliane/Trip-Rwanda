import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { stripe, getAppUrl } from "@/lib/stripe";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const user = await getUser();
    if (!user || user.role !== "owner") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { subscriptionId } = await req.json();

    if (!subscriptionId || typeof subscriptionId !== "string") {
      return NextResponse.json(
        { message: "Missing subscriptionId" },
        { status: 400 }
      );
    }

    const db = getDb();
    const subscription = db
      .prepare(
        `SELECT id, amount_usd, status FROM owner_subscriptions WHERE id = ? AND owner_id = ?`
      )
      .get(subscriptionId, user.id) as
      | { id: string; amount_usd: number; status: string }
      | undefined;

    if (!subscription) {
      return NextResponse.json(
        { message: "Subscription not found" },
        { status: 404 }
      );
    }

    if (subscription.status === "paid") {
      return NextResponse.json(
        { message: "Subscription already paid" },
        { status: 400 }
      );
    }

    // If Stripe not configured, use mock
    if (!stripe || !process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({
        useMock: true,
        message: "Stripe not configured. Use mock payment instead.",
      });
    }

    const appUrl = getAppUrl();

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Monthly Subscription",
              description: "TripRwanda platform subscription for property owners",
            },
            unit_amount: subscription.amount_usd * 100, // Convert to cents
          },
          quantity: 1,
        },
      ],
      metadata: {
        subscriptionId: subscription.id,
        ownerId: user.id,
        type: "subscription",
      },
      success_url: `${appUrl}/owner/billing?success=true`,
      cancel_url: `${appUrl}/owner/billing/pay/${subscriptionId}?canceled=true`,
      customer_email: user.email,
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error: any) {
    console.error("Subscription payment error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
