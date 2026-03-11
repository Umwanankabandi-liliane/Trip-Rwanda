import Database from "better-sqlite3";
import path from "node:path";
import bcrypt from "bcryptjs";
import { newId } from "./id";

declare global {
  var __triprwandaSqlite: Database.Database | undefined;
}

export function getDb(): Database.Database {
  if (globalThis.__triprwandaSqlite) return globalThis.__triprwandaSqlite;

  const dbPath = path.join(process.cwd(), "data.sqlite");
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  migrate(db);
  seed(db);

  globalThis.__triprwandaSqlite = db;
  return db;
}

export function migrate(db = getDb()) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      role TEXT NOT NULL CHECK (role IN ('owner','admin')),
      password_hash TEXT NOT NULL,
      stripe_account_id TEXT,
      subscription_status TEXT CHECK (subscription_status IN ('active','inactive','trial')) DEFAULT 'trial',
      subscription_paid_until TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      neighborhood TEXT NOT NULL,
      city TEXT NOT NULL,
      price_per_night_usd INTEGER NOT NULL,
      max_guests INTEGER NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending','approved','rejected')),
      owner_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS listing_photos (
      id TEXT PRIMARY KEY,
      listing_id TEXT NOT NULL,
      url TEXT NOT NULL,
      alt TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      listing_id TEXT NOT NULL,
      guest_name TEXT NOT NULL,
      guest_phone TEXT,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL UNIQUE,
      provider TEXT NOT NULL CHECK (provider IN ('mock','stripe','momo')),
      status TEXT NOT NULL CHECK (status IN ('pending','paid','failed')),
      amount_usd INTEGER NOT NULL,
      platform_fee_usd INTEGER NOT NULL DEFAULT 0,
      owner_payout_usd INTEGER NOT NULL DEFAULT 0,
      stripe_payment_intent_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS owner_subscriptions (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      amount_usd INTEGER NOT NULL,
      period_start TEXT NOT NULL,
      period_end TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending','paid','expired')),
      stripe_payment_id TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS platform_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Initialize platform settings
  const settingsCount = db.prepare(`SELECT COUNT(*) as c FROM platform_settings`).get() as { c: number };
  if (settingsCount.c === 0) {
    const now = new Date().toISOString();
    db.prepare(`INSERT INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)`).run('booking_commission_percent', '15', now);
    db.prepare(`INSERT INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)`).run('monthly_subscription_usd', '10', now);
    db.prepare(`INSERT INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)`).run('trial_days', '7', now);
  }
}

function seed(db: Database.Database) {
  const usersCount = db.prepare(`SELECT COUNT(*) as c FROM users`).get() as {
    c: number;
  };

  if (usersCount.c === 0) {
    const now = new Date().toISOString();

    const adminId = newId("usr");
    db.prepare(
      `INSERT INTO users (id, name, email, phone, role, password_hash, created_at)
       VALUES (?,?,?,?,?,?,?)`
    ).run(
      adminId,
      "Admin",
      "admin@triprwanda.local",
      null,
      "admin",
      bcrypt.hashSync("Admin123!", 10),
      now
    );

    const ownerId = newId("usr");
    db.prepare(
      `INSERT INTO users (id, name, email, phone, role, password_hash, created_at)
       VALUES (?,?,?,?,?,?,?)`
    ).run(
      ownerId,
      "Demo Owner",
      "owner@triprwanda.local",
      "+250 7xx xxx xxx",
      "owner",
      bcrypt.hashSync("Owner123!", 10),
      now
    );

    const listingInsert = db.prepare(
      `INSERT INTO listings
       (id, title, neighborhood, city, price_per_night_usd, max_guests, status, owner_id, created_at)
       VALUES (?,?,?,?,?,?,?,?,?)`
    );
    const photoInsert = db.prepare(
      `INSERT INTO listing_photos (id, listing_id, url, alt, sort_order) VALUES (?,?,?,?,?)`
    );

    const l1 = newId("lst");
    listingInsert.run(
      l1,
      "Modern 1BR near Kigali Convention Centre",
      "Kacyiru",
      "Kigali",
      80,
      2,
      "approved",
      ownerId,
      now
    );
    [
      "https://images.unsplash.com/photo-1617713974954-024c7b96b4a7?auto=format&fit=crop&w=1600&q=80",
      "https://picsum.photos/seed/kigali-apt-2/1200/800",
      "https://picsum.photos/seed/kigali-apt-3/1200/800",
    ].forEach((url, idx) =>
      photoInsert.run(newId("pho"), l1, url, "Apartment photo", idx)
    );

    const l2 = newId("lst");
    listingInsert.run(
      l2,
      "Cozy studio with city view",
      "Kimihurura",
      "Kigali",
      55,
      2,
      "approved",
      ownerId,
      now
    );
    [
      "https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=1600&q=80",
      "https://picsum.photos/seed/kigali-studio-2/1200/800",
    ].forEach((url, idx) =>
      photoInsert.run(newId("pho"), l2, url, "Apartment photo", idx)
    );

    const l3 = newId("lst");
    listingInsert.run(
      l3,
      "Family apartment close to shops",
      "Remera",
      "Kigali",
      95,
      4,
      "pending",
      ownerId,
      now
    );
    ["https://picsum.photos/seed/kigali-family-1/1200/800"].forEach(
      (url, idx) => photoInsert.run(newId("pho"), l3, url, "Apartment photo", idx)
    );
  }
}

