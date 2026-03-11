import { getDb } from "./db";

export function getPlatformSetting(key: string): string | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT value FROM platform_settings WHERE key = ?`)
    .get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function getBookingCommissionPercent(): number {
  return parseInt(getPlatformSetting("booking_commission_percent") ?? "15");
}

export function getMonthlySubscriptionUsd(): number {
  return parseInt(getPlatformSetting("monthly_subscription_usd") ?? "10");
}

export function getTrialDays(): number {
  return parseInt(getPlatformSetting("trial_days") ?? "7");
}

export function calculatePaymentSplit(totalAmountUsd: number): {
  total: number;
  platformFee: number;
  ownerPayout: number;
} {
  const commissionPercent = getBookingCommissionPercent();
  const platformFee = Math.floor((totalAmountUsd * commissionPercent) / 100);
  const ownerPayout = totalAmountUsd - platformFee;

  return {
    total: totalAmountUsd,
    platformFee,
    ownerPayout,
  };
}

// Check if owner's subscription is active
export function isOwnerSubscriptionActive(ownerId: string): {
  active: boolean;
  daysRemaining: number;
  status: "active" | "trial" | "expired";
} {
  const db = getDb();
  const owner = db
    .prepare(
      `SELECT subscription_status, subscription_paid_until, created_at FROM users WHERE id = ? AND role = 'owner'`
    )
    .get(ownerId) as
    | {
        subscription_status: "active" | "inactive" | "trial";
        subscription_paid_until: string | null;
        created_at: string;
      }
    | undefined;

  if (!owner) {
    return { active: false, daysRemaining: 0, status: "expired" };
  }

  const now = new Date();
  const trialDays = getTrialDays();
  const createdAt = new Date(owner.created_at);
  const trialEnds = new Date(createdAt.getTime() + trialDays * 24 * 60 * 60 * 1000);

  // Check if in trial period
  if (owner.subscription_status === "trial" && now < trialEnds) {
    const daysRemaining = Math.ceil((trialEnds.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
    return { active: true, daysRemaining, status: "trial" };
  }

  // Check if subscription is paid
  if (owner.subscription_status === "active" && owner.subscription_paid_until) {
    const paidUntil = new Date(owner.subscription_paid_until);
    if (now < paidUntil) {
      const daysRemaining = Math.ceil((paidUntil.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
      return { active: true, daysRemaining, status: "active" };
    }
  }

  return { active: false, daysRemaining: 0, status: "expired" };
}

// Create subscription payment record
export function createOwnerSubscription(ownerId: string): {
  id: string;
  amount: number;
  periodEnd: string;
} {
  const db = getDb();
  const now = new Date();
  const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
  const amount = getMonthlySubscriptionUsd();
  const id = require("./id").newId("sub");

  db.prepare(
    `INSERT INTO owner_subscriptions (id, owner_id, amount_usd, period_start, period_end, status, created_at)
     VALUES (?,?,?,?,?,?,?)`
  ).run(
    id,
    ownerId,
    amount,
    now.toISOString(),
    periodEnd.toISOString(),
    "pending",
    now.toISOString()
  );

  return {
    id,
    amount,
    periodEnd: periodEnd.toISOString(),
  };
}

// Mark subscription as paid
export function markSubscriptionPaid(subscriptionId: string, stripePaymentId?: string) {
  const db = getDb();
  
  // Get subscription details
  const subscription = db
    .prepare(`SELECT owner_id, period_end FROM owner_subscriptions WHERE id = ?`)
    .get(subscriptionId) as { owner_id: string; period_end: string } | undefined;

  if (!subscription) return;

  // Update subscription status
  db.prepare(`UPDATE owner_subscriptions SET status = 'paid', stripe_payment_id = ? WHERE id = ?`)
    .run(stripePaymentId ?? null, subscriptionId);

  // Update user subscription status
  db.prepare(
    `UPDATE users SET subscription_status = 'active', subscription_paid_until = ? WHERE id = ?`
  ).run(subscription.period_end, subscription.owner_id);
}
