import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { isOwnerSubscriptionActive, getMonthlySubscriptionUsd } from "@/lib/subscription";

export default async function OwnerBillingPage() {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/owner/billing")}`);
  if (user.role !== "owner") redirect("/");

  const subscription = isOwnerSubscriptionActive(user.id);
  const monthlyFee = getMonthlySubscriptionUsd();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Subscription & Billing</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Manage your subscription to keep listings active.
      </p>

      {/* Subscription Status */}
      <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/15 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Current Status</h2>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-sm font-medium capitalize ${
                  subscription.active
                    ? subscription.status === "trial"
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100"
                      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100"
                    : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
                }`}
              >
                {subscription.status}
              </span>
              {subscription.active && (
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  {subscription.daysRemaining} days remaining
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">${monthlyFee}</div>
            <div className="text-sm text-zinc-600 dark:text-zinc-400">per month</div>
          </div>
        </div>

        {subscription.status === "trial" && (
          <div className="mt-4 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-sm text-blue-700 dark:text-blue-300">
            🎉 You're on a free trial! Pay before it expires to keep your listings active.
          </div>
        )}

        {!subscription.active && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            ⚠️ Your subscription has expired. Pay now to reactivate your listings.
          </div>
        )}
      </div>

      {/* Payment Form */}
      <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/15 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold">Pay Monthly Subscription</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          ${monthlyFee}/month to keep your listings active and visible to guests.
        </p>

        <form action={paySubscriptionAction} className="mt-4">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Pay ${monthlyFee} for 30 days
          </button>
        </form>
      </div>

      {/* How It Works */}
      <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6 dark:border-white/15 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold">How Payments Work</h2>
        <div className="mt-4 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
          <div className="flex gap-3">
            <span className="text-emerald-600">✓</span>
            <div>
              <strong>Monthly Subscription:</strong> ${monthlyFee}/month to list properties
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-emerald-600">✓</span>
            <div>
              <strong>Booking Commission:</strong> Platform keeps 15% of each booking
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-emerald-600">✓</span>
            <div>
              <strong>Automatic Payouts:</strong> You get 85% of booking value directly
            </div>
          </div>
          <div className="flex gap-3">
            <span className="text-emerald-600">✓</span>
            <div>
              <strong>Example:</strong> Guest pays $100 → You get $85, Platform gets $15
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

async function paySubscriptionAction() {
  "use server";
  const { redirect } = await import("next/navigation");
  const { getUser } = await import("@/lib/auth");
  const { createOwnerSubscription } = await import("@/lib/subscription");

  const user = await getUser();
  if (!user || user.role !== "owner") {
    redirect("/login");
    return; // TypeScript safety
  }

  // Create subscription record
  const subscription = createOwnerSubscription(user.id);

  // Redirect to payment page
  redirect(`/owner/billing/pay/${subscription.id}`);
}
