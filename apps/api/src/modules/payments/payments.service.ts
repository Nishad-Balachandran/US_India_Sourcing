import { Injectable } from "@nestjs/common";

@Injectable()
export class PaymentsService {
  createEscrowIntent(input: { tenantId: string; amountUsd: number; provider: "stripe" | "paypal" | "escrow" }) {
    return {
      status: "pending",
      provider: input.provider,
      amountUsd: input.amountUsd,
      escrowRef: `esc_${Date.now()}`,
      note: "Replace with live Stripe/PayPal/Escrow partner integration.",
    };
  }
}
