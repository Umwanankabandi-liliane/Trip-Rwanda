import { createBooking, getListing, listBookings } from "@/lib/store";
import { formatUsd, nightsBetween } from "@/lib/format";
import { notFound, redirect } from "next/navigation";

export default async function ListingPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const { id } = params;
  const listing = getListing(id);
  if (!listing) notFound();

  const message = asString(searchParams.message);
  const error = asString(searchParams.error);

  const bookings = listBookings({ listingId: id });

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-white dark:border-white/15 dark:bg-zinc-950">
            <div className="grid gap-2 p-4">
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {listing.neighborhood}, {listing.city}
              </p>
              <h1 className="text-2xl font-semibold tracking-tight">
                {listing.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <span className="rounded-full bg-black/[.04] px-3 py-1 text-xs font-medium dark:bg-white/[.08]">
                  {formatUsd(listing.pricePerNightUsd)}/night
                </span>
                <span>•</span>
                <span>Up to {listing.maxGuests} guests</span>
                <span>•</span>
                <span className="capitalize">{listing.status}</span>
              </div>
            </div>

            <div className="grid gap-2 p-4 pt-0 sm:grid-cols-2">
              {listing.photos.slice(0, 4).map((p) => (
                <div
                  key={p.url}
                  className="aspect-[4/3] overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.url}
                    alt={p.alt}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-black/10 bg-white p-4 text-sm text-zinc-700 dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-300">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Owner
                </div>
                <div className="font-medium">{listing.ownerName}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Contact
                </div>
                <div className="font-medium">
                  {listing.ownerPhone ?? "—"}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950">
            <h2 className="text-base font-semibold">Recent bookings</h2>
            <div className="mt-3 grid gap-2 text-sm text-zinc-700 dark:text-zinc-300">
              {bookings.length === 0 ? (
                <div className="text-zinc-600 dark:text-zinc-400">
                  No bookings yet.
                </div>
              ) : (
                bookings.slice(0, 5).map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/10 px-3 py-2 dark:border-white/15"
                  >
                    <div className="font-medium">{b.guestName}</div>
                    <div className="text-zinc-600 dark:text-zinc-400">
                      {b.checkIn} → {b.checkOut}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950">
            <h2 className="text-base font-semibold">Book dates</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Payment is mocked for now (next step: Momo/Stripe).
            </p>

            {message ? (
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
                {message}
              </div>
            ) : null}
            {error ? (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            ) : null}

            <form action={bookAction} className="mt-4 grid gap-3">
              <input type="hidden" name="listingId" value={listing.id} />
              <label className="grid gap-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Your name
                </span>
                <input
                  required
                  name="guestName"
                  className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
                />
              </label>
              <label className="grid gap-1">
                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Phone (optional)
                </span>
                <input
                  name="guestPhone"
                  placeholder="+250..."
                  className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Check-in
                  </span>
                  <input
                    required
                    type="date"
                    name="checkIn"
                    className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Check-out
                  </span>
                  <input
                    required
                    type="date"
                    name="checkOut"
                    className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
                  />
                </label>
              </div>

              <button
                disabled={listing.status !== "approved"}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-xl bg-black px-5 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                Confirm booking
              </button>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Total will be calculated after dates are selected in the next
                iteration.
              </p>
            </form>
          </div>

          <div className="mt-4 rounded-2xl border border-black/10 bg-white p-4 text-sm text-zinc-700 dark:border-white/15 dark:bg-zinc-950 dark:text-zinc-300">
            <h3 className="font-semibold">Tip for MVP</h3>
            <p className="mt-2 leading-6 text-zinc-600 dark:text-zinc-400">
              Start with a few verified apartments in one neighborhood. Build
              supply first, then drive demand using SEO + diaspora groups.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

async function bookAction(formData: FormData) {
  "use server";
  const listingId = asRequiredString(formData.get("listingId"));
  const guestName = asRequiredString(formData.get("guestName"));
  const guestPhone = asOptionalString(formData.get("guestPhone"));
  const checkIn = asRequiredString(formData.get("checkIn"));
  const checkOut = asRequiredString(formData.get("checkOut"));

  const nights = nightsBetween(checkIn, checkOut);
  if (!nights) {
    redirect(
      `/listings/${listingId}?error=${encodeURIComponent(
        "Please choose valid dates."
      )}`
    );
  }

  const result = createBooking({
    listingId,
    guestName,
    guestPhone,
    checkIn,
    checkOut,
  });

  if (!result.ok) {
    redirect(
      `/listings/${listingId}?error=${encodeURIComponent(result.message)}`
    );
  }

  redirect(`/checkout/${result.booking.paymentId}`);
}

function asString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length ? s : undefined;
}

function asRequiredString(v: FormDataEntryValue | null): string {
  if (typeof v !== "string") throw new Error("Invalid form value");
  const s = v.trim();
  if (!s) throw new Error("Missing form value");
  return s;
}

function asOptionalString(v: FormDataEntryValue | null): string | undefined {
  if (v == null) return undefined;
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length ? s : undefined;
}

