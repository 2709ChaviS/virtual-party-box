import type { PaymentRail } from "./types";

// Off until you add it. Plan: Solana Pay transfer request with a unique reference key per intent,
// confirmed by finding a transaction that includes that reference. Amounts in USDC minor units.
export const solanaRail: PaymentRail = {
  id: "solana",
  async createIntent() { throw new Error("Solana rail is not enabled yet"); },
  async confirm() { throw new Error("Solana rail is not enabled yet"); },
};
