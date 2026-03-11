import { getUser } from "@/lib/auth";
import { createAccountLink, getConnectAccountId, createConnectAccount } from "@/lib/connect";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getUser();

  if (!user || user.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get or create Stripe Connect account
  let accountId = getConnectAccountId(user.id);
  
  if (!accountId) {
    accountId = await createConnectAccount(user.id, user.email, user.name);
  }

  if (!accountId) {
    return NextResponse.json(
      { error: "Failed to create Connect account" },
      { status: 500 }
    );
  }

  // Generate onboarding link
  const onboardingUrl = await createAccountLink(accountId, user.id);

  if (!onboardingUrl) {
    return NextResponse.json(
      { error: "Failed to create onboarding link" },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: onboardingUrl });
}
