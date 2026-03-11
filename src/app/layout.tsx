import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { getUser } from "@/lib/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TripRwanda — Kigali short-stays",
  description:
    "Discover verified short-stay apartments in Kigali. Owners can list and manage bookings.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-dvh bg-white text-zinc-950 dark:bg-black dark:text-zinc-50">
          <header className="sticky top-0 z-10 border-b border-emerald-900/10 bg-white/80 backdrop-blur dark:border-white/15 dark:bg-black/60">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
              <Link href="/" className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-xs font-bold text-white shadow-sm">
                  TR
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold tracking-tight">
                    TripRwanda
                  </span>
                  <span className="text-[11px] font-medium uppercase text-emerald-900/80">
                    Kigali stays
                  </span>
                </span>
              </Link>
              <nav className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                <Link
                  href="/listings"
                  className="rounded-md px-2 py-1 hover:bg-emerald-600/10 hover:text-emerald-800 dark:hover:bg-white/[.08]"
                >
                  Listings
                </Link>
                <Link
                  href="/owner"
                  className="rounded-md px-2 py-1 hover:bg-emerald-600/10 hover:text-emerald-800 dark:hover:bg-white/[.08]"
                >
                  For owners
                </Link>
                <Link
                  href="/admin"
                  className="rounded-md px-2 py-1 hover:bg-emerald-600/10 hover:text-emerald-800 dark:hover:bg-white/[.08]"
                >
                  Admin
                </Link>
                <div className="mx-1 h-5 w-px bg-black/10 dark:bg-white/15" />
                {user ? (
                  <>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      {user.name}
                    </span>
                    <form action="/logout" method="post">
                      <button className="rounded-md px-2 py-1 font-medium text-emerald-800 hover:bg-emerald-600/10 dark:text-emerald-300 dark:hover:bg-white/[.08]">
                        Sign out
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login?next=%2F"
                      className="rounded-md px-2 py-1 font-medium text-emerald-800 hover:bg-emerald-600/10 dark:text-emerald-300 dark:hover:bg-white/[.08]"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/signup"
                      className="rounded-md bg-emerald-700 px-3 py-1 font-medium text-white hover:bg-emerald-800"
                    >
                      Sign up
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </header>
          {children}
          <footer className="border-t border-emerald-900/10 py-8 text-center text-sm text-zinc-600 dark:border-white/15 dark:text-zinc-400">
            <div className="mx-auto max-w-6xl px-4">
              © {new Date().getFullYear()} TripRwanda
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
