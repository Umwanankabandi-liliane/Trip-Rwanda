import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { formatUsd } from "@/lib/format";

export default async function PaySubscriptionPage({
  params,
}: {
  params: { subscriptionId: string };
}) {
  const user = await getUser();
  if (!user) redirect(`/login`);
  if (user.role !== "owner") redirect("/");

  const db = getDb();
  const subscription = db
    .prepare(
      `SELECT id, amount_usd, period_start, period_end, status FROM owner_subscriptions WHERE id = ? AND owner_id = ?`
    )
    .get(params.subscriptionId, user.id) as
    | {
        id: string;
        amount_usd: number;
        period_start: string;
        period_end: string;
        status: string;
      }
    | undefined;

  if (!subscription) notFound();

  const stripeEnabled = !!process.env.STRIPE_SECRET_KEY;
  const periodEnd = new Date(subscription.period_end).toLocaleDateString();

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Pay Subscription</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Monthly fee to keep your listings active.
      </p>

      <div className="mt-6 rounded-2xl border border-emerald-900/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Monthly Subscription
            </div>
            <div className="text-xl font-semibold">
              {formatUsd(subscription.amount_usd)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Valid Until
            </div>
            <div className="text-sm font-medium">{periodEnd}</div>
          </div>
        </div>

        {subscription.status === "paid" ? (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
            ✓ Already paid. Your subscription is active.
          </div>
        ) : (
          <>
            {stripeEnabled ? (
              <form action={stripePaymentAction} className="mt-4 grid gap-2">
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <button className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800">
                  Pay with Stripe
                </button>
              </form>
            ) : (
              <form action={mockPaymentAction} className="mt-4 grid gap-2">
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <button className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800">
                  Pay now (Mock payment)
                </button>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Demo mode. Add Stripe keys for real payments.
                </p>
              </form>
            )}
          </>
        )}
      </div>
    </main>
  );
}

async function stripePaymentAction(formData: FormData) {
  "use server";
  const { redirect } = await import("next/navigation");
  const subscriptionId = formData.get("subscriptionId") as string;

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const response = await fetch(`${appUrl}/api/owner/pay-subscription`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscriptionId }),
    });

    const data = await response.json();

    if (data.url) {
      redirect(data.url);
    } else {
      throw new Error(data.message || "Failed to create checkout");
    }
  } catch (error: any) {
    redirect(
      `/owner/billing/pay/${subscriptionId}?error=${encodeURIComponent(error.message)}`
    );
  }
}

async function mockPaymentAction(formData: FormData) {
  "use server";
  const { redirect } = await import("next/navigation");
  const { markSubscriptionPaid } = await import("@/lib/subscription");
  const subscriptionId = formData.get("subscriptionId") as string;

  markSubscriptionPaid(subscriptionId);
  redirect(`/owner/billing?message=${encodeURIComponent("Subscription paid successfully!")}`);
}
