import { getUser } from "@/lib/auth";
import { createListingForOwner } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) {
    const url = new URL(`/login?next=${encodeURIComponent("/owner")}`, req.url);
    return NextResponse.redirect(url, 303);
  }
  if (user.role !== "owner") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData();

  const title = asRequiredString(form.get("title"));
  const neighborhood = asRequiredString(form.get("neighborhood"));

  const maxGuests = asRequiredNumber(form.get("maxGuests"));
  const pricePerNightUsd = asRequiredNumber(form.get("pricePerNightUsd"));

  const photosRaw = asOptionalString(form.get("photos")) ?? "";
  const photoUrls = photosRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);

  const photos = (photoUrls.length ? photoUrls : ["https://picsum.photos/seed/new-listing/1200/800"]).map(
    (url) => ({ url, alt: title })
  );

  const listing = createListingForOwner({
    ownerId: user.id,
    title,
    neighborhood,
    city: "Kigali",
    maxGuests,
    pricePerNightUsd,
    photos,
  });

  const url = new URL(`/owner?message=${encodeURIComponent(`Listing "${listing.title}" submitted. Pending approval.`)}`, req.url);
  return NextResponse.redirect(url, 303);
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

function asRequiredNumber(v: FormDataEntryValue | null): number {
  const s = asRequiredString(v);
  const n = Number(s);
  if (!Number.isFinite(n)) throw new Error("Invalid number");
  return n;
}

