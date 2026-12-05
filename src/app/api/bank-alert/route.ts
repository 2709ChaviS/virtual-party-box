import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Your bank-alert forwarder (Apps Script or an SMS forwarder) POSTs { amount: "149.37", utr?: "..." } here.
export async function POST(req: Request) {
  if (req.headers.get("x-secret") !== process.env.BANK_ALERT_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const { amount, utr } = await req.json();
  const minor = Math.round(Number(amount) * 100);
  const since = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const { data } = await db()
    .from("payments")
    .select("id,box_id")
    .eq("purpose", "reveal_fee")
    .eq("status", "pending")
    .eq("amount_minor", minor)
    .gte("created_at", since);
  // Only auto-confirm when exactly one pending order has this amount.
  if (!data || data.length !== 1) return NextResponse.json({ ok: false, matched: data?.length ?? 0 });
  await db().from("payments").update({ status: "confirmed", external_id: utr ?? null, confirmed_at: new Date().toISOString() }).eq("id", data[0].id);
  await db().from("boxes").update({ reveal_status: "unlocked" }).eq("id", data[0].box_id);
  return NextResponse.json({ ok: true });
}
