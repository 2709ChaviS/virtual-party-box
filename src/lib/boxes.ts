import { db } from "./db";
import { hashToken } from "./tokens";

export const boxByManage = async (token: string) =>
  (await db().from("boxes").select("*").eq("manage_token_hash", hashToken(token)).maybeSingle()).data;

export const boxByShare = async (token: string) =>
  (await db().from("boxes").select("*").eq("share_token", token).maybeSingle()).data;

export const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
