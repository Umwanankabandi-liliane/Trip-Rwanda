import { listListings } from "@/lib/store";
import { formatUsd } from "@/lib/format";
import Link from "next/link";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/admin")}`);
  if (user.role !== "admin") redirect("/");

  const message = asString(searchParams.message);

  const listings = listListings({ includeUnapproved: true });
  const pending = listings.filter((l) => l.status === "pending");
  const approved = listings.filter((l) => l.status === "approved");
  const rejected = listings.filter((l) => l.status === "rejected");

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Approve listings to make them visible & bookable.
      </p>

      {message ? (
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          {message}
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Section title={`Pending (${pending.length})`}>
          {pending.length === 0 ? (
            <Empty />
          ) : (
            pending.map((l) => (
              <ListingRow key={l.id} id={l.id} title={l.title}>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {l.neighborhood} • {formatUsd(l.pricePerNightUsd)}/night •{" "}
                  {l.ownerName}
                </div>
                <div className="mt-2 flex gap-2">
                  <StatusButton id={l.id} status="approved" label="Approve" />
                  <StatusButton id={l.id} status="rejected" label="Reject" />
                </div>
              </ListingRow>
            ))
          )}
        </Section>

        <Section title={`Approved (${approved.length})`}>
          {approved.length === 0 ? (
            <Empty />
          ) : (
            approved.slice(0, 8).map((l) => (
              <ListingRow key={l.id} id={l.id} title={l.title}>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {l.neighborhood} • {formatUsd(l.pricePerNightUsd)}/night
                </div>
              </ListingRow>
            ))
          )}
        </Section>

        <Section title={`Rejected (${rejected.length})`}>
          {rejected.length === 0 ? (
            <Empty />
          ) : (
            rejected.slice(0, 8).map((l) => (
              <ListingRow key={l.id} id={l.id} title={l.title}>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  {l.neighborhood} • {formatUsd(l.pricePerNightUsd)}/night
                </div>
              </ListingRow>
            ))
          )}
        </Section>
      </div>
    </main>
  );
}

function Section({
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

function ListingRow({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-black/10 p-3 dark:border-white/15">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/listings/${id}`} className="font-medium hover:underline">
          {title}
        </Link>
        <span className="rounded-full bg-black/[.04] px-2 py-1 text-[11px] font-medium dark:bg-white/[.08]">
          {id}
        </span>
      </div>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function StatusButton({
  id,
  status,
  label,
}: {
  id: string;
  status: "approved" | "rejected";
  label: string;
}) {
  return (
    <form action="/api/admin/set-status" method="post">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button
        className={
          status === "approved"
            ? "inline-flex h-9 items-center justify-center rounded-xl bg-black px-3 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            : "inline-flex h-9 items-center justify-center rounded-xl border border-black/10 px-3 text-sm font-medium hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]"
        }
      >
        {label}
      </button>
    </form>
  );
}

function Empty() {
  return (
    <div className="rounded-xl border border-dashed border-black/20 px-3 py-6 text-sm text-zinc-600 dark:border-white/20 dark:text-zinc-400">
      Nothing here yet.
    </div>
  );
}

function asString(v: string | string[] | undefined): string | undefined {
  if (Array.isArray(v)) return v[0];
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length ? s : undefined;
}

