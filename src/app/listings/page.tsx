import { listListings } from "@/lib/store";
import { formatUsd } from "@/lib/format";
import Link from "next/link";

export default function ListingsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Listings</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Search Kigali short-stay apartments and book instantly.
      </p>

      <ListingsSearch searchParams={searchParams} />
    </main>
  );
}

async function ListingsSearch({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const q = asString(searchParams.q);
  const neighborhood = asString(searchParams.neighborhood);
  const minUsd = asNumber(searchParams.minUsd);
  const maxUsd = asNumber(searchParams.maxUsd);

  const listings = listListings({ q, neighborhood, minUsd, maxUsd });

  return (
    <>
      <form
        className="mt-6 grid gap-3 rounded-2xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950 sm:grid-cols-4"
        action="/listings"
      >
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Search
          </span>
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="e.g. Kacyiru, city view"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Neighborhood
          </span>
          <input
            name="neighborhood"
            defaultValue={neighborhood ?? ""}
            placeholder="e.g. Kimihurura"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Min (USD)
          </span>
          <input
            name="minUsd"
            inputMode="numeric"
            defaultValue={minUsd ?? ""}
            placeholder="0"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Max (USD)
          </span>
          <input
            name="maxUsd"
            inputMode="numeric"
            defaultValue={maxUsd ?? ""}
            placeholder="200"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
        </label>

        <div className="sm:col-span-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Showing <span className="font-medium">{listings.length}</span>{" "}
            approved listings
          </p>
          <div className="flex gap-2">
            <Link
              href="/listings"
              className="inline-flex h-10 items-center justify-center rounded-xl border border-black/10 px-4 text-sm font-medium hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]"
            >
              Reset
            </Link>
            <button className="inline-flex h-10 items-center justify-center rounded-xl bg-black px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200">
              Search
            </button>
          </div>
        </div>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((l) => (
          <Link
            key={l.id}
            href={`/listings/${l.id}`}
            className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/15 dark:bg-zinc-950"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={l.photos[0]?.url}
                alt={l.photos[0]?.alt ?? l.title}
                className="h-full w-full object-cover transition group-hover:scale-[1.02]"
              />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold leading-6">{l.title}</h3>
                <div className="shrink-0 rounded-full bg-black/[.04] px-3 py-1 text-xs font-medium text-zinc-800 dark:bg-white/[.08] dark:text-zinc-200">
                  {formatUsd(l.pricePerNightUsd)}/night
                </div>
              </div>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                {l.neighborhood}, {l.city} • up to {l.maxGuests} guests
              </p>
            </div>
          </Link>
        ))}
      </div>

      {listings.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-black/20 bg-white p-6 text-sm text-zinc-700 dark:border-white/20 dark:bg-zinc-950 dark:text-zinc-300">
          No results. Try clearing filters.
        </div>
      ) : null}
    </>
  );
}

function asString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length ? s : undefined;
}

function asNumber(v: string | string[] | undefined): number | undefined {
  const s = asString(v);
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

