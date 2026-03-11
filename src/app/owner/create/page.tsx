import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function CreateListingPage() {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/owner/create")}`);
  if (user.role !== "owner") redirect("/");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Create listing</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Submit a new property listing for admin approval.
      </p>

      <form
        action="/api/owner/create-listing"
        method="post"
        className="mt-6 grid gap-3 rounded-2xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-zinc-950"
      >
        <div className="rounded-xl border border-black/10 bg-black/[.02] px-3 py-2 text-sm dark:border-white/15 dark:bg-white/[.06]">
          Signed in as <span className="font-medium">{user.email}</span>
        </div>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Title
          </span>
          <input
            required
            name="title"
            placeholder="e.g. Modern 2BR in Kacyiru"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 sm:col-span-2">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Neighborhood
            </span>
            <input
              required
              name="neighborhood"
              placeholder="Kimihurura, Kacyiru, Remera..."
              className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Max guests
            </span>
            <input
              required
              name="maxGuests"
              defaultValue={2}
              inputMode="numeric"
              className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
            />
          </label>
        </div>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Price per night (USD)
          </span>
          <input
            required
            name="pricePerNightUsd"
            defaultValue={80}
            inputMode="numeric"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Photo URLs (comma-separated)
          </span>
          <input
            name="photos"
            defaultValue="https://picsum.photos/seed/owner-1/1200/800, https://picsum.photos/seed/owner-2/1200/800"
            className="h-10 rounded-xl border border-black/10 bg-transparent px-3 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/15 dark:focus:ring-white/20"
          />
          <span className="text-xs text-zinc-500 dark:text-zinc-500">
            Enter image URLs separated by commas. Use services like Unsplash or
            Picsum for demo photos.
          </span>
        </label>

        <div className="mt-2 flex gap-3">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800"
          >
            Submit for approval
          </button>
          <a
            href="/owner"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-black/10 px-5 text-sm font-medium hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]"
          >
            Cancel
          </a>
        </div>
      </form>
    </main>
  );
}
