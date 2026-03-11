import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listListingsByOwner } from "@/lib/store";
import { isOwnerSubscriptionActive } from "@/lib/subscription";
import { getConnectAccountId, isAccountOnboarded } from "@/lib/connect";
import { formatUsd } from "@/lib/format";
import Link from "next/link";

export default async function OwnerPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/owner")}`);
  if (user.role !== "owner") redirect("/");

  const message = asString(searchParams.message);
  const connectStatus = asString(searchParams.connect);
  const myListings = listListingsByOwner(user.id);
  const subscription = isOwnerSubscriptionActive(user.id);
  const pending = myListings.filter((l) => l.status === "pending");
  const approved = myListings.filter((l) => l.status === "approved");
  const rejected = myListings.filter((l) => l.status === "rejected");

  // Check if owner has completed Stripe Connect onboarding
  const connectAccountId = getConnectAccountId(user.id);
  const isOnboarded = connectAccountId
    ? await isAccountOnboarded(connectAccountId)
    : false;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      {/* Connect Onboarding Success */}
      {connectStatus === "success" && (
        <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <div className="font-semibold text-emerald-800 dark:text-emerald-200">
            ✅ Bank Account Connected!
          </div>
          <div className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">
            You'll automatically receive 85% of every booking payment.
          </div>
        </div>
      )}

      {/* Connect Onboarding Required */}
      {!isOnboarded && connectStatus !== "success" && (
        <div className="mb-6 rounded-2xl border border-purple-500/30 bg-purple-500/10 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold text-purple-800 dark:text-purple-200">
                💰 Connect Your Bank Account
              </div>
              <div className="mt-1 text-sm text-purple-700 dark:text-purple-300">
                Connect your Mobile Money or bank account to receive automatic
                payouts (85% of every booking).
              </div>
            </div>
            <form action={connectAccountAction}>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-purple-700 px-4 text-sm font-medium text-white hover:bg-purple-800"
              >
                Connect Now
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Subscription Warning */}
      {!subscription.active && (
        <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold text-red-800 dark:text-red-200">
                ⚠️ Subscription Expired
              </div>
              <div className="mt-1 text-sm text-red-700 dark:text-red-300">
                Your listings are hidden. Pay your monthly subscription to reactivate them.
              </div>
            </div>
            <Link
              href="/owner/billing"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-red-700 px-4 text-sm font-medium text-white hover:bg-red-800"
            >
              Pay Now
            </Link>
          </div>
        </div>
      )}

      {subscription.status === "trial" && (
        <div className="mb-6 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-semibold text-blue-800 dark:text-blue-200">
                🎉 Free Trial Active
              </div>
              <div className="mt-1 text-sm text-blue-700 dark:text-blue-300">
                {subscription.daysRemaining} days remaining. Pay before it expires!
              </div>
            </div>
            <Link
              href="/owner/billing"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-blue-700 px-4 text-sm font-medium text-blue-800 hover:bg-blue-100 dark:text-blue-200"
            >
              View Billing
            </Link>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Property Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Manage your listings and view booking information.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/owner/billing"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-black/10 px-4 text-sm font-medium hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]"
          >
            💳 Billing
          </Link>
          <Link
            href="/owner/create"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-700 px-4 text-sm font-medium text-white hover:bg-emerald-800"
          >
            + Create listing
          </Link>
        </div>
      </div>

      {message ? (
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          {message}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <StatusSection title={`Pending (${pending.length})`}>
          {pending.length === 0 ? (
            <EmptyState message="No pending listings" />
          ) : (
            pending.map((l) => <ListingCard key={l.id} listing={l} />)
          )}
        </StatusSection>

        <StatusSection title={`Approved (${approved.length})`}>
          {approved.length === 0 ? (
            <EmptyState message="No approved listings yet" />
          ) : (
            approved.map((l) => <ListingCard key={l.id} listing={l} />)
          )}
        </StatusSection>

        <StatusSection title={`Rejected (${rejected.length})`}>
          {rejected.length === 0 ? (
            <EmptyState message="No rejected listings" />
          ) : (
            rejected.map((l) => <ListingCard key={l.id} listing={l} />)
          )}
        </StatusSection>
      </div>
    </main>
  );
}

function StatusSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-3 grid gap-3">{children}</div>
    </section>
  );
}

function ListingCard({ listing }: { listing: any }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group rounded-xl border border-black/10 p-3 hover:bg-black/[.02] dark:border-white/15 dark:hover:bg-white/[.04]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="font-medium group-hover:underline">{listing.title}</div>
        <div
          className={`rounded-full px-2 py-1 text-[11px] font-medium capitalize ${
            listing.status === "approved"
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100"
              : listing.status === "pending"
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100"
                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
          }`}
        >
          {listing.status}
        </div>
      </div>
      <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
        {listing.neighborhood} • {formatUsd(listing.pricePerNightUsd)}/night •{" "}
        {listing.maxGuests} guests
      </div>
    </Link>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-black/20 px-3 py-6 text-center text-sm text-zinc-600 dark:border-white/20 dark:text-zinc-400">
      {message}
    </div>
  );
}

async function connectAccountAction() {
  "use server";
  const { redirect } = await import("next/navigation");

  // Call API to generate onboarding link
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/owner/connect/onboard`, {
    method: "GET",
    headers: {
      cookie: (await import("next/headers")).cookies().toString(),
    },
  });

  if (!res.ok) {
    redirect("/owner?error=connect-failed");
    return;
  }

  const { url } = (await res.json()) as { url: string };
  redirect(url);
}

function asString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length ? s : undefined;
}

