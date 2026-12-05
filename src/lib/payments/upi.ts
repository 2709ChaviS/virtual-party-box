import type { PaymentRail } from "./types";

export const upiPayload = (destination: string, amountMinor: bigint | number) =>
  `upi://pay?pa=${encodeURIComponent(destination)}&am=${(Number(amountMinor) / 100).toFixed(2)}&cu=INR`;

// Reveal fee: matched against forwarded bank alerts (unique paise per order).
// Gifts: the organizer confirms them in the app.
export const upiRail = (lookupAlert: (amountMinor: bigint) => Promise<string | null>): PaymentRail => ({
  id: "upi",
  async createIntent(req) {
    const paise = BigInt(1 + Math.floor(Math.random() * 99));
    const amountMinor = req.purpose === "reveal_fee" ? req.amountMinor + paise : req.amountMinor;
    return {
      rail: "upi",
      reference: `${req.boxId.slice(0, 8)}-${amountMinor}`,
      amountMinor,
      currency: "INR",
      display: {
        amount: `₹${(Number(amountMinor) / 100).toFixed(2)}`,
        qrPayload: upiPayload(req.destination, amountMinor),
        note: req.purpose === "reveal_fee" ? "Pay this exact amount so we can match it." : "The organizer confirms each gift.",
      },
    };
  },
  async confirm(intent) {
    const utr = await lookupAlert(intent.amountMinor);
    return utr ? { confirmed: true, externalId: utr } : { confirmed: false };
  },
});
