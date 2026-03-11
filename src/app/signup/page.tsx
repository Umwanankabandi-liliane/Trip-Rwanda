import { getDb } from "@/lib/db";
import { signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { newId } from "@/lib/id";
import Link from "next/link";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const error = asString(searchParams.error);
  const success = asString(searchParams.success);
  const next = asString(searchParams.next) ?? "/owner";

  return (
    <main className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Sign up as a property owner to list your apartments.
      </p>

      {error ? (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          {success}
        </div>
      ) : null}

      <form action={signupAction} className="mt-6 grid gap-3">
        <input type="hidden" name="next" value={next} />
        
        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Full name
          </span>
          <input
            required
            name="name"
            type="text"
            placeholder="John Doe"
            className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600/25 dark:border-white/15 dark:bg-zinc-950 dark:focus:ring-emerald-400/25"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Email
          </span>
          <input
            required
            name="email"
            type="email"
            placeholder="you@example.com"
            className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600/25 dark:border-white/15 dark:bg-zinc-950 dark:focus:ring-emerald-400/25"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Phone (optional)
          </span>
          <input
            name="phone"
            type="tel"
            placeholder="+250 7xx xxx xxx"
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
            minLength={8}
            placeholder="At least 8 characters"
            className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600/25 dark:border-white/15 dark:bg-zinc-950 dark:focus:ring-emerald-400/25"
          />
        </label>

        <label className="grid gap-1">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
            Confirm password
          </span>
          <input
            required
            name="confirmPassword"
            type="password"
            minLength={8}
            placeholder="Re-enter password"
            className="h-10 rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-emerald-600/25 dark:border-white/15 dark:bg-zinc-950 dark:focus:ring-emerald-400/25"
          />
        </label>

        <button className="mt-2 inline-flex h-11 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-medium text-white hover:bg-emerald-800">
          Create account
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          Sign in
        </Link>
      </p>
    </main>
  );
}

async function signupAction(formData: FormData) {
  "use server";
  const name = asRequiredString(formData.get("name"));
  const email = asRequiredString(formData.get("email")).toLowerCase();
  const phone = asOptionalString(formData.get("phone"));
  const password = asRequiredString(formData.get("password"));
  const confirmPassword = asRequiredString(formData.get("confirmPassword"));
  const next = asOptionalString(formData.get("next")) ?? "/owner";

  // Validation
  if (password.length < 8) {
    redirect(`/signup?error=${encodeURIComponent("Password must be at least 8 characters.")}`);
  }

  if (password !== confirmPassword) {
    redirect(`/signup?error=${encodeURIComponent("Passwords do not match.")}`);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    redirect(`/signup?error=${encodeURIComponent("Invalid email address.")}`);
  }

  // Check if user exists
  const db = getDb();
  const existing = db
    .prepare(`SELECT id FROM users WHERE email = ?`)
    .get(email);

  if (existing) {
    redirect(`/signup?error=${encodeURIComponent("Email already registered. Please sign in.")}`);
  }

  // Create user
  const userId = newId("usr");
  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (id, name, email, phone, role, password_hash, created_at)
     VALUES (?,?,?,?,?,?,?)`
  ).run(userId, name, email, phone || null, "owner", passwordHash, now);

  // Auto sign in
  const result = await signIn(email, password);
  if (!result.ok) {
    redirect(`/login?error=${encodeURIComponent("Account created but sign in failed. Please try logging in.")}`);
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
