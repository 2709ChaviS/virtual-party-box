
"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { boxByManage, boxByShare } from "@/lib/boxes";
import { hashToken, newToken } from "@/lib/tokens";
import { getRail } from "@/lib/payments";

const createSchema = z.object({
  recipient: z.string().trim().min(1).max(60),
  occasion: z.string().trim().min(1).max(40),
  revealAt: z.string().min(1),
  upi: z.string().trim().max(80).optional(),
});

const postSchema = z.object({
  name: z.string().trim().min(1).max(40),
  kind: z.enum(["text", "meme"]),
  body: z.string().trim().min(1).max(280),
});

async function enforceRateLimit(
  action: string,
  scope: string,
  maxRequests: number,
  windowSeconds: number
) {
  const requestHeaders = await headers();

  const ip =
    requestHeaders.get("x-real-ip") ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local-development";

  const rateKey = hashToken(`${action}:${ip}:${scope}`);

  const { data, error } = await db().rpc("check_rate_limit", {
    p_rate_key: rateKey,
    p_max_requests: maxRequests,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("Rate limit check failed:", error.message);
    throw new Error("Unable to process request. Please try again.");
  }

  if (data !== true) {
    throw new Error("Too many requests. Please try again later.");
  }
}

export async function createBox(formData: FormData) {
  const p = createSchema.parse(Object.fromEntries(formData));

  await enforceRateLimit("create-box", "global", 3, 3600);

  const revealDate = new Date(p.revealAt);

  if (Number.isNaN(revealDate.getTime())) {
    throw new Error("Invalid reveal date.");
  }

  const share = newToken();
  const manage = newToken();

  const { error } = await db().from("boxes").insert({
    share_token: share,
    share_token_hash: hashToken(share),
    manage_token_hash: hashToken(manage),
    recipient_name: p.recipient,
    occasion: p.occasion,
    reveal_at: revealDate.toISOString(),
    gift_destination: p.upi || null,
  });

  if (error) throw new Error(error.message);

  redirect(`/m/${manage}`);
}

export async function addContribution(
  shareToken: string,
  formData: FormData
) {
  const p = postSchema.parse(Object.fromEntries(formData));

  const box = await boxByShare(shareToken);

  if (!box) throw new Error("Box not found");

  await enforceRateLimit(
    "add-contribution",
    box.id,
    5,
    600
  );

  const jar = await cookies();

  let device = jar.get("pb_device")?.value;

  if (!device) {
    device = newToken();

    jar.set("pb_device", device, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  const { error } = await db().from("contributions").insert({
    box_id: box.id,
    author_name: p.name,
    device_hash: hashToken(device),
    kind: p.kind,
    body: p.body,
  });

  if (error) throw new Error(error.message);

  redirect(`/b/${shareToken}?sent=1`);
}

export async function moderate(
  manageToken: string,
  id: string,
  status: "approved" | "hidden"
) {
  const box = await boxByManage(manageToken);

  if (!box) throw new Error("Invalid link");

  const { error } = await db()
    .from("contributions")
    .update({ status })
    .eq("id", id)
    .eq("box_id", box.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/m/${manageToken}`);
}

export async function startRevealFee(manageToken: string) {
  const box = await boxByManage(manageToken);

  if (!box) throw new Error("Invalid link");

  const rail = getRail("upi", async () => null);

  const intent = await rail.createIntent({
    boxId: box.id,
    purpose: "reveal_fee",
    amountMinor: BigInt(process.env.REVEAL_FEE_PAISE ?? "14900"),
    currency: "INR",
    destination: process.env.PLATFORM_UPI_ID!,
  });

  const { error } = await db().from("payments").upsert(
    {
      box_id: box.id,
      purpose: "reveal_fee",
      rail: "upi",
      amount_minor: intent.amountMinor.toString(),
      currency: "INR",
      reference: intent.reference,
    },
    { onConflict: "rail,reference", ignoreDuplicates: true }
  );

  if (error) throw new Error(error.message);

  revalidatePath(`/m/${manageToken}`);
}
