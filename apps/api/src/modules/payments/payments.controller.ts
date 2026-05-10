import { Body, Controller, Inject, Post } from "@nestjs/common";
import { PaymentsService } from "./payments.service.js";

@Controller("payments")
export class PaymentsController {
  constructor(@Inject(PaymentsService) private readonly paymentsService: PaymentsService) {}

  @Post("escrow-intent")
  createEscrowIntent(
    @Body() body: { tenantId: string; amountUsd: number; provider: "stripe" | "paypal" | "escrow" },
  ) {
    return this.paymentsService.createEscrowIntent(body);
  }
}
