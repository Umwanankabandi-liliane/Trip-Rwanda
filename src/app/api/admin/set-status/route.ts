import { setListingStatus } from "@/lib/store";
import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) {
    const url = new URL(`/login?next=${encodeURIComponent("/admin")}`, req.url);
    return NextResponse.redirect(url, 303);
  }
  if (user.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData();
  const id = asRequiredString(form.get("id"));
  const status = asRequiredString(form.get("status"));

  if (status !== "approved" && status !== "rejected") {
    throw new Error("Invalid status");
  }

  const listing = setListingStatus(id, status);
  const msg = listing
    ? `Listing ${id} set to ${status}.`
    : `Listing ${id} not found.`;

  const url = new URL(`/admin?message=${encodeURIComponent(msg)}`, req.url);
  return NextResponse.redirect(url, 303);
}

function asRequiredString(v: FormDataEntryValue | null): string {
  if (typeof v !== "string") throw new Error("Invalid form value");
  const s = v.trim();
  if (!s) throw new Error("Missing form value");
  return s;
}

