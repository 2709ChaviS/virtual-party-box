import { upiRail } from "./upi";
import { solanaRail } from "./solana";
import type { Rail } from "./types";

const enabled = (process.env.ENABLED_RAILS ?? "upi").split(",");

export function getRail(id: Rail, upiAlertLookup: Parameters<typeof upiRail>[0]) {
  if (!enabled.includes(id)) throw new Error(`Rail ${id} is switched off`);
  return id === "upi" ? upiRail(upiAlertLookup) : solanaRail;
}
// To add Solana later: implement solana.ts, then set ENABLED_RAILS=upi,solana.
