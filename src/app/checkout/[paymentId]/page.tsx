import { formatUsd } from "@/lib/format";
import { getPayment } from "@/lib/store";
import { notFound } from "next/navigation";

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: { paymentId: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const payment = getPayment(params.paymentId);
  if (!payment) notFound();

  const success = searchParams.success === "true";
  const canceled = searchParams.canceled === "true";
  const stripeEnabled = !!process.env.STRIPE_SECRET_KEY;

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {stripeEnabled
          ? "Secure payment powered by Stripe"
          : "Demo payment mode (Stripe not configured)"}
      </p>

      {success && payment.status === "paid" ? (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          ✓ Payment successful! Your booking is confirmed.
        </div>
      ) : null}

      {canceled ? (
        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">
          Payment was canceled. You can try again below.
        </div>
      ) : null}

      <div className="mt-6 rounded-2xl border border-emerald-900/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Amount
            </div>
            <div className="text-xl font-semibold">
              {formatUsd(payment.amountUsd)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Status
            </div>
            <div className="mt-1 inline-flex rounded-full bg-black/[.04] px-3 py-1 text-xs font-medium capitalize dark:bg-white/[.08]">
              {payment.status}
            </div>
          </div>
        </div>

        {payment.status === "paid" ? (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
            ✓ Payment complete. Your booking is confirmed.
          </div>
        ) : (
          <>
            {stripeEnabled ? (
              <StripeCheckoutButton paymentId={payment.id} />
            ) : (
              <form
                action="/api/pay/mock"
                method="post"
                className="mt-4 grid gap-2"
              >
                <input type="hidden" name="paymentId" value={payment.id} />
                <button className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800">
                  Pay now (Mock payment)
                </button>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  This simulates payment success. Add Stripe keys to .env.local
                  for real payments.
                </p>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}

function StripeCheckoutButton({ paymentId }: { paymentId: string }) {
  return (
    <form action={stripeCheckoutAction} className="mt-4 grid gap-2">
      <input type="hidden" name="paymentId" value={paymentId} />
      <button className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800">
        Pay with Stripe
      </button>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        You'll be redirected to Stripe's secure checkout.
      </p>
    </form>
  );
}

async function stripeCheckoutAction(formData: FormData) {
  "use server";
  const paymentId = formData.get("paymentId") as string;

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const response = await fetch(`${appUrl}/api/pay/stripe/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId }),
    });

    const data = await response.json();

    if (data.url) {
      // Redirect to Stripe checkout
      const { redirect } = await import("next/navigation");
      redirect(data.url);
    } else if (data.useMock) {
      // Fallback to mock if Stripe not configured
      const { redirect } = await import("next/navigation");
      redirect(`/checkout/${paymentId}?error=stripe-not-configured`);
    } else {
      throw new Error(data.message || "Failed to create checkout");
    }
  } catch (error: any) {
    console.error("Checkout error:", error);
    const { redirect } = await import("next/navigation");
    redirect(`/checkout/${paymentId}?error=${encodeURIComponent(error.message)}`);
  }
}

