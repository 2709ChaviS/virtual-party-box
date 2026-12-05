export type Rail = "upi" | "solana";
export type Purpose = "gift" | "reveal_fee";

export type PaymentRequest = {
  boxId: string;
  purpose: Purpose;
  amountMinor: bigint;   // paise for INR; token minor units for Solana later
  currency: string;
  destination: string;   // UPI ID now, wallet address later
};

export type PaymentIntent = {
  rail: Rail;
  reference: string;
  amountMinor: bigint;
  currency: string;
  display: { amount: string; qrPayload: string; note: string };
};

export type Confirmation = { confirmed: boolean; externalId?: string };

// Every rail implements this. The UI and server actions never mention UPI or Solana directly.
export interface PaymentRail {
  id: Rail;
  createIntent(req: PaymentRequest): Promise<PaymentIntent>;
  confirm(intent: Pick<PaymentIntent, "reference" | "amountMinor" | "currency">): Promise<Confirmation>;
}
