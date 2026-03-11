/**
 * Stripe Connect utilities for property owner payouts
 */
import { stripe } from "./stripe";
import { getDb } from "./db";

/**
 * Create a Stripe Connect Express account for a property owner
 */
export async function createConnectAccount(
  userId: string,
  email: string,
  name: string
): Promise<string | null> {
  if (!stripe) {
    console.warn("Stripe not configured");
    return null;
  }

  try {
    const account = await stripe.accounts.create({
      type: "express",
      email: email,
      capabilities: {
        transfers: { requested: true },
      },
      business_type: "individual",
      metadata: {
        userId: userId,
        platform: "TripRwanda",
      },
    });

    // Save account ID to database
    const db = getDb();
    db.prepare(
      "UPDATE users SET stripe_account_id = ? WHERE id = ?"
    ).run(account.id, userId);

    return account.id;
  } catch (error) {
    console.error("Failed to create Stripe Connect account:", error);
    return null;
  }
}

/**
 * Generate an Account Link for onboarding
 */
export async function createAccountLink(
  accountId: string,
  userId: string
): Promise<string | null> {
  if (!stripe) return null;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${baseUrl}/owner/connect/refresh`,
      return_url: `${baseUrl}/owner/connect/success`,
      type: "account_onboarding",
    });

    return accountLink.url;
  } catch (error) {
    console.error("Failed to create account link:", error);
    return null;
  }
}

/**
 * Check if an owner has completed Stripe Connect onboarding
 */
export async function isAccountOnboarded(accountId: string): Promise<boolean> {
  if (!stripe) return false;

  try {
    const account = await stripe.accounts.retrieve(accountId);
    return account.details_submitted === true && account.charges_enabled === true;
  } catch (error) {
    console.error("Failed to check account status:", error);
    return false;
  }
}

/**
 * Get the connect account ID for a user
 */
export function getConnectAccountId(userId: string): string | null {
  const db = getDb();
  const row = db
    .prepare("SELECT stripe_account_id FROM users WHERE id = ?")
    .get(userId) as { stripe_account_id: string | null } | undefined;

  return row?.stripe_account_id || null;
}
