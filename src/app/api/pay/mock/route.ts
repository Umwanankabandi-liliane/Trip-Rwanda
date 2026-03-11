import { markPaymentPaid } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const form = await req.formData();
  const paymentId = form.get("paymentId");
  if (typeof paymentId !== "string" || !paymentId.trim()) {
    return NextResponse.json({ message: "Missing paymentId" }, { status: 400 });
  }

  markPaymentPaid(paymentId.trim());
  const url = new URL(`/checkout/${encodeURIComponent(paymentId.trim())}`, req.url);
  return NextResponse.redirect(url, 303);
}

