import { getDb } from "./db";
import { newId } from "./id";
import type { Booking, Listing, ListingId, ListingStatus } from "./types";
import { nightsBetween } from "./format";

export function listListings(params?: {
  q?: string;
  neighborhood?: string;
  minUsd?: number;
  maxUsd?: number;
  includeUnapproved?: boolean;
}): Listing[] {
  const db = getDb();

  const where: string[] = [];
  const args: unknown[] = [];

  if (!params?.includeUnapproved) {
    where.push(`l.status = 'approved'`);
  }

  if (params?.q) {
    where.push(`(LOWER(l.title) LIKE ? OR LOWER(l.neighborhood) LIKE ?)`);
    const q = `%${params.q.trim().toLowerCase()}%`;
    args.push(q, q);
  }

  if (params?.neighborhood) {
    where.push(`LOWER(l.neighborhood) = ?`);
    args.push(params.neighborhood.trim().toLowerCase());
  }

  if (params?.minUsd != null) {
    where.push(`l.price_per_night_usd >= ?`);
    args.push(Math.floor(params.minUsd));
  }

  if (params?.maxUsd != null) {
    where.push(`l.price_per_night_usd <= ?`);
    args.push(Math.floor(params.maxUsd));
  }

  const rows = db
    .prepare(
      `
      SELECT
        l.id,
        l.title,
        l.neighborhood,
        l.city,
        l.price_per_night_usd as pricePerNightUsd,
        l.max_guests as maxGuests,
        l.status,
        u.name as ownerName,
        u.phone as ownerPhone
      FROM listings l
      JOIN users u ON u.id = l.owner_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY l.price_per_night_usd ASC
    `
    )
    .all(...args) as Array<
    Omit<Listing, "photos"> & { ownerPhone: string | null }
  >;

  const photoRows = db
    .prepare(
      `SELECT listing_id as listingId, url, alt, sort_order as sortOrder FROM listing_photos ORDER BY sort_order ASC`
    )
    .all() as Array<{
    listingId: string;
    url: string;
    alt: string;
    sortOrder: number;
  }>;

  const photosByListing = new Map<string, Listing["photos"]>();
  for (const p of photoRows) {
    const list = photosByListing.get(p.listingId) ?? [];
    list.push({ url: p.url, alt: p.alt });
    photosByListing.set(p.listingId, list);
  }

  return rows.map((r) => ({
    ...r,
    ownerPhone: r.ownerPhone ?? undefined,
    photos: photosByListing.get(r.id) ?? [],
  }));
}

export function getListing(id: ListingId): Listing | undefined {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT
        l.id,
        l.title,
        l.neighborhood,
        l.city,
        l.price_per_night_usd as pricePerNightUsd,
        l.max_guests as maxGuests,
        l.status,
        u.name as ownerName,
        u.phone as ownerPhone
      FROM listings l
      JOIN users u ON u.id = l.owner_id
      WHERE l.id = ?
    `
    )
    .get(id) as (Omit<Listing, "photos"> & { ownerPhone: string | null }) | undefined;

  if (!row) return undefined;
  const photos = db
    .prepare(
      `SELECT url, alt FROM listing_photos WHERE listing_id = ? ORDER BY sort_order ASC`
    )
    .all(id) as Array<{ url: string; alt: string }>;

  return { ...row, ownerPhone: row.ownerPhone ?? undefined, photos };
}

export function listListingsByOwner(ownerId: string): Listing[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT
        l.id,
        l.title,
        l.neighborhood,
        l.city,
        l.price_per_night_usd as pricePerNightUsd,
        l.max_guests as maxGuests,
        l.status,
        u.name as ownerName,
        u.phone as ownerPhone
      FROM listings l
      JOIN users u ON u.id = l.owner_id
      WHERE l.owner_id = ?
      ORDER BY l.created_at DESC
    `
    )
    .all(ownerId) as Array<
    Omit<Listing, "photos"> & { ownerPhone: string | null }
  >;

  const listingIds = rows.map((r) => r.id);
  if (listingIds.length === 0) return [];

  const photoRows = db
    .prepare(
      `SELECT listing_id as listingId, url, alt, sort_order as sortOrder 
       FROM listing_photos 
       WHERE listing_id IN (${listingIds.map(() => "?").join(",")})
       ORDER BY sort_order ASC`
    )
    .all(...listingIds) as Array<{
    listingId: string;
    url: string;
    alt: string;
    sortOrder: number;
  }>;

  const photosByListing = new Map<string, Listing["photos"]>();
  for (const p of photoRows) {
    const list = photosByListing.get(p.listingId) ?? [];
    list.push({ url: p.url, alt: p.alt });
    photosByListing.set(p.listingId, list);
  }

  return rows.map((r) => ({
    ...r,
    ownerPhone: r.ownerPhone ?? undefined,
    photos: photosByListing.get(r.id) ?? [],
  }));
}

export function createListingForOwner(input: {
  ownerId: string;
  title: string;
  neighborhood: string;
  city: "Kigali";
  pricePerNightUsd: number;
  maxGuests: number;
  photos: { url: string; alt: string }[];
}): Listing {
  const db = getDb();
  const id = newId("lst");
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO listings
     (id, title, neighborhood, city, price_per_night_usd, max_guests, status, owner_id, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).run(
    id,
    input.title,
    input.neighborhood,
    input.city,
    Math.floor(input.pricePerNightUsd),
    Math.floor(input.maxGuests),
    "pending",
    input.ownerId,
    now
  );

  const stmt = db.prepare(
    `INSERT INTO listing_photos (id, listing_id, url, alt, sort_order) VALUES (?,?,?,?,?)`
  );
  input.photos.slice(0, 10).forEach((p, idx) => {
    stmt.run(newId("pho"), id, p.url, p.alt, idx);
  });

  const listing = getListing(id);
  if (!listing) throw new Error("Failed to create listing");
  return listing;
}

export function setListingStatus(
  id: ListingId,
  status: ListingStatus
): Listing | undefined {
  const db = getDb();
  db.prepare(`UPDATE listings SET status = ? WHERE id = ?`).run(status, id);
  return getListing(id);
}

function parseDate(date: string): number {
  // Expect YYYY-MM-DD
  const ms = Date.parse(`${date}T00:00:00.000Z`);
  return Number.isFinite(ms) ? ms : NaN;
}

export function createBooking(input: Omit<Booking, "id" | "createdAt">): {
  ok: true;
  booking: Booking & { paymentId: string; paymentStatus: "pending" | "paid" | "failed"; amountUsd: number };
} | {
  ok: false;
  message: string;
} {
  const db = getDb();
  const listing = getListing(input.listingId);
  if (!listing) return { ok: false, message: "Listing not found." };
  if (listing.status !== "approved") return { ok: false, message: "This listing is not bookable yet." };

  const checkInMs = parseDate(input.checkIn);
  const checkOutMs = parseDate(input.checkOut);
  if (!Number.isFinite(checkInMs) || !Number.isFinite(checkOutMs)) {
    return { ok: false, message: "Invalid dates." };
  }
  if (checkOutMs <= checkInMs) {
    return { ok: false, message: "Check-out must be after check-in." };
  }

  const overlapsRow = db
    .prepare(
      `
      SELECT COUNT(*) as c
      FROM bookings
      WHERE listing_id = ?
        AND ? < check_out
        AND ? > check_in
    `
    )
    .get(input.listingId, input.checkIn, input.checkOut) as { c: number };
  const overlaps = overlapsRow.c > 0;
  if (overlaps) return { ok: false, message: "Those dates are already booked." };

  const now = new Date().toISOString();
  const bookingId = newId("bok");
  db.prepare(
    `INSERT INTO bookings (id, listing_id, guest_name, guest_phone, check_in, check_out, created_at)
     VALUES (?,?,?,?,?,?,?)`
  ).run(
    bookingId,
    input.listingId,
    input.guestName,
    input.guestPhone ?? null,
    input.checkIn,
    input.checkOut,
    now
  );

  const nights = nightsBetween(input.checkIn, input.checkOut) ?? 1;
  const amountUsd = nights * listing.pricePerNightUsd;
  
  // Calculate commission split
  const { calculatePaymentSplit } = require("./subscription");
  const split = calculatePaymentSplit(amountUsd);
  
  const paymentId = newId("pay");
  db.prepare(
    `INSERT INTO payments (id, booking_id, provider, status, amount_usd, platform_fee_usd, owner_payout_usd, created_at)
     VALUES (?,?,?,?,?,?,?,?)`
  ).run(paymentId, bookingId, "mock", "pending", amountUsd, split.platformFee, split.ownerPayout, now);

  const booking: Booking & { paymentId: string; paymentStatus: "pending" | "paid" | "failed"; amountUsd: number } = {
    id: bookingId,
    listingId: input.listingId,
    guestName: input.guestName,
    guestPhone: input.guestPhone,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    createdAt: now,
    paymentId,
    paymentStatus: "pending",
    amountUsd,
  };

  return { ok: true, booking };
}

export function listBookings(params?: { listingId?: ListingId }): Booking[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT
        id,
        listing_id as listingId,
        guest_name as guestName,
        guest_phone as guestPhone,
        check_in as checkIn,
        check_out as checkOut,
        created_at as createdAt
      FROM bookings
      ${params?.listingId ? "WHERE listing_id = ?" : ""}
      ORDER BY created_at DESC
    `
    )
    .all(...(params?.listingId ? [params.listingId] : [])) as Booking[];

  return rows.map((r) => ({ ...r, guestPhone: r.guestPhone ?? undefined }));
}

export function getPayment(paymentId: string): {
  id: string;
  bookingId: string;
  provider: "mock" | "stripe" | "momo";
  status: "pending" | "paid" | "failed";
  amountUsd: number;
  createdAt: string;
} | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, booking_id as bookingId, provider, status, amount_usd as amountUsd, created_at as createdAt
       FROM payments WHERE id = ?`
    )
    .get(paymentId) as
    | {
        id: string;
        bookingId: string;
        provider: "mock" | "stripe" | "momo";
        status: "pending" | "paid" | "failed";
        amountUsd: number;
        createdAt: string;
      }
    | undefined;
  return row ?? null;
}

export function getPaymentById(paymentId: string): {
  id: string;
  booking_id: string;
  owner_id: string;
  total_usd: number;
  platform_fee_usd: number;
  owner_payout_usd: number;
} | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT 
        p.id,
        p.booking_id,
        l.owner_id,
        p.amount_usd as total_usd,
        p.platform_fee_usd,
        p.owner_payout_usd
       FROM payments p
       JOIN bookings b ON b.id = p.booking_id
       JOIN listings l ON l.id = b.listing_id
       WHERE p.id = ?`
    )
    .get(paymentId) as
    | {
        id: string;
        booking_id: string;
        owner_id: string;
        total_usd: number;
        platform_fee_usd: number;
        owner_payout_usd: number;
      }
    | undefined;
  return row ?? null;
}

export function markPaymentPaid(paymentId: string) {
  const db = getDb();
  db.prepare(`UPDATE payments SET status = 'paid' WHERE id = ?`).run(paymentId);
}

