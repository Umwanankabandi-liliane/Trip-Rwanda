import { getUser } from "@/lib/auth";
import { createConnectAccount } from "@/lib/connect";
import { NextResponse } from "next/server";

export async function POST() {
  const user = await getUser();

  if (!user || user.role !== "owner") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accountId = await createConnectAccount(user.id, user.email, user.name);

  if (!accountId) {
    return NextResponse.json(
      { error: "Failed to create Connect account" },
      { status: 500 }
    );
  }

  return NextResponse.json({ accountId });
}
