import { getUser } from "@/lib/auth";
import { getPayment } from "@/lib/store";
import { stripe, getAppUrl } from "@/lib/stripe";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const user = await getUser();
    const { paymentId } = await req.json();

    if (!paymentId || typeof paymentId !== "string") {
      return NextResponse.json(
        { message: "Missing paymentId" },
        { status: 400 }
      );
    }

    const payment = getPayment(paymentId);
    if (!payment) {
      return NextResponse.json(
        { message: "Payment not found" },
        { status: 404 }
      );
    }

    if (payment.status === "paid") {
      return NextResponse.json(
        { message: "Payment already completed" },
        { status: 400 }
      );
    }

    // If Stripe is not configured, use mock payment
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
              name: "Accommodation Booking",
              description: `Payment for booking ${payment.bookingId}`,
            },
            unit_amount: payment.amountUsd * 100, // Convert to cents
          },
          quantity: 1,
        },
      ],
      metadata: {
        paymentId: payment.id,
        bookingId: payment.bookingId,
      },
      success_url: `${appUrl}/checkout/${paymentId}?success=true`,
      cancel_url: `${appUrl}/checkout/${paymentId}?canceled=true`,
      customer_email: user?.email,
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error: any) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to create checkout session" },
      { status: 500 }
    );
  }
}
