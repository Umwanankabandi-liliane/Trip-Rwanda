import { signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const error = asString(searchParams.error);
  const next = asString(searchParams.next) ?? "/";

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Owner and admin accounts use the same login page.
      </p>

      {error ? (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      <form action={loginAction} className="mt-6 grid gap-3">
        <input type="hidden" name="next" value={next} />
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Email
          </span>
          <input
            required
            name="email"
            type="email"
            className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600/25 dark:border-white/15 dark:bg-zinc-950 dark:focus:ring-emerald-400/25"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Password
          </span>
          <input
            required
            name="password"
            type="password"
            className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600/25 dark:border-white/15 dark:bg-zinc-950 dark:focus:ring-emerald-400/25"
          />
        </label>
        <button className="mt-2 inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800">
          Sign in
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Don't have an account?{" "}
        <Link
          href={`/signup?next=${encodeURIComponent(next)}`}
          className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Sign up
        </Link>
      </p>
    </main>
  );
}

async function loginAction(formData: FormData) {
  "use server";
  const email = asRequiredString(formData.get("email")).toLowerCase();
  const password = asRequiredString(formData.get("password"));
  const next = asOptionalString(formData.get("next")) ?? "/";

  const result = await signIn(email, password);
  if (!result.ok) {
    redirect(`/login?error=${encodeURIComponent(result.message)}`);
  }

  redirect(next);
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

