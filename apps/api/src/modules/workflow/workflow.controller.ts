import {
  Body,
  Controller,
  Get,
  Headers,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { AuthService } from "../auth/auth.service.js";
import { WorkflowService } from "./workflow.service.js";

type EndToEndRequest = {
  buyerName: string;
  requestText: string;
  destinationCity?: string;
  destinationCountry?: string;
  targetDeliveryDays?: number;
  targetUnitPriceUsd?: number | null;
};

type RoleChatRequest = {
  role: "buyer" | "supplier";
  message: string;
  actorName?: string;
};

type HumanApprovalRequest = {
  workflow: string;
  action: string;
  reviewerName: string;
  reviewerRole: string;
  note: string;
  approved: boolean;
  runId?: string;
  metadata?: Record<string, unknown>;
};

type CreateSupplierQuoteDraftRequest = {
  rfqId: string;
  summary: string;
};

@Controller()
export class WorkflowController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(WorkflowService) private readonly workflowService: WorkflowService,
  ) {}

  @Post("workflow/end-to-end")
  async runEndToEnd(
    @Headers("x-api-key") apiKey: string | undefined,
    @Headers("x-human-approval-id") approvalId: string | undefined,
    @Body() body: EndToEndRequest,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!approvalId?.trim()) {
      throw new HttpException("Missing x-human-approval-id header", HttpStatus.FORBIDDEN);
    }
    await this.requireApproval(tenantId, approvalId.trim(), {
      workflow: "RFQ Creation",
      action: "Submit sourcing request to synchronous workflow",
    });
    return this.workflowService.runSync(tenantId, body);
  }

  @Post("workflow/end-to-end/async")
  async runEndToEndAsync(
    @Headers("x-api-key") apiKey: string | undefined,
    @Headers("x-human-approval-id") approvalId: string | undefined,
    @Body() body: EndToEndRequest,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!approvalId?.trim()) {
      throw new HttpException("Missing x-human-approval-id header", HttpStatus.FORBIDDEN);
    }
    await this.requireApproval(tenantId, approvalId.trim(), {
      workflow: "RFQ Creation",
      action: "Submit sourcing request to async workflow",
    });
    return this.workflowService.runAsync(tenantId, body);
  }

  @Get("workflow/runs")
  async listRuns(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("limit") limitRaw?: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const limit = Math.min(Math.max(Number(limitRaw ?? 20), 1), 100);
    return this.workflowService.listRuns(tenantId, limit);
  }

  @Get("workflow/runs/:runId")
  async getRun(
    @Headers("x-api-key") apiKey: string | undefined,
    @Param("runId") runId: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const run = await this.workflowService.getRun(tenantId, runId);
    if (!run) {
      throw new HttpException("Run not found", HttpStatus.NOT_FOUND);
    }
    return run;
  }

  @Get("workflow/dead-letter-queue")
  async deadLetterQueue(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("limit") limitRaw?: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const limit = Math.min(Math.max(Number(limitRaw ?? 20), 1), 100);
    return this.workflowService.listDeadLetterQueue(tenantId, limit);
  }

  @Post("agents/sourcing-copilot")
  async sourcingCopilot(
    @Headers("x-api-key") apiKey: string | undefined,
    @Body() body: EndToEndRequest,
  ) {
    await this.requireTenantId(apiKey);
    return this.workflowService.buildRequirement(body);
  }

  @Post("agents/supplier-discovery")
  async supplierDiscovery(
    @Headers("x-api-key") apiKey: string | undefined,
    @Body() body: EndToEndRequest,
  ) {
    await this.requireTenantId(apiKey);
    const requirement = this.workflowService.buildRequirement(body);
    return { suppliers: this.workflowService.discoverSuppliers(requirement, 10) };
  }

  @Get("suppliers/search")
  async searchSuppliers(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("q") query = "",
    @Query("limit") limitRaw?: string,
  ) {
    await this.requireTenantId(apiKey);
    const limit = Math.min(Math.max(Number(limitRaw ?? 10), 1), 50);
    return { suppliers: await this.workflowService.searchSuppliers(query, limit) };
  }

  @Post("chat/submit")
  async submitRoleChat(
    @Headers("x-api-key") apiKey: string | undefined,
    @Headers("x-human-approval-id") approvalId: string | undefined,
    @Body() body: RoleChatRequest,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!body.message || body.message.trim().length < 3) {
      throw new HttpException("Message must be at least 3 characters", HttpStatus.BAD_REQUEST);
    }

    if (!approvalId?.trim()) {
      throw new HttpException("Missing x-human-approval-id header", HttpStatus.FORBIDDEN);
    }

    const expected =
      body.role === "buyer"
        ? {
            workflow: "AI RFQ Assistant",
            action: "Generate AI RFQ draft from buyer intent",
          }
        : {
            workflow: "Role Chat",
            action: "Trigger supplier growth workflow",
          };
    await this.requireApproval(tenantId, approvalId.trim(), expected);

    return this.workflowService.submitRoleBasedRequirement(tenantId, body);
  }

  @Get("supplier/rfqs")
  async listSupplierRfqs(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("limit") limitRaw?: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const limit = Math.min(Math.max(Number(limitRaw ?? 20), 1), 100);
    return this.workflowService.listSupplierRfqs(tenantId, limit);
  }

  @Post("supplier/rfqs/:rfqId/review")
  async reviewSupplierRfq(
    @Headers("x-api-key") apiKey: string | undefined,
    @Headers("x-human-approval-id") approvalId: string | undefined,
    @Param("rfqId") rfqId: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!approvalId?.trim()) {
      throw new HttpException("Missing x-human-approval-id header", HttpStatus.FORBIDDEN);
    }
    await this.requireApproval(tenantId, approvalId.trim(), {
      workflow: "Supplier RFQs",
      action: "Move RFQ into reviewing state",
    });
    return this.workflowService.markSupplierRfqReviewing(tenantId, rfqId);
  }

  @Post("supplier/quotes/draft")
  async createSupplierQuoteDraft(
    @Headers("x-api-key") apiKey: string | undefined,
    @Headers("x-human-approval-id") approvalId: string | undefined,
    @Body() body: CreateSupplierQuoteDraftRequest,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!approvalId?.trim()) {
      throw new HttpException("Missing x-human-approval-id header", HttpStatus.FORBIDDEN);
    }
    if (!body.rfqId?.trim() || !body.summary?.trim()) {
      throw new HttpException("rfqId and summary are required", HttpStatus.BAD_REQUEST);
    }
    await this.requireApproval(tenantId, approvalId.trim(), {
      workflow: "AI Quote Assistant",
      action: "Generate supplier quote draft",
    });
    return this.workflowService.createSupplierQuoteDraft(tenantId, body.rfqId.trim(), body.summary.trim());
  }

  @Get("supplier/orders")
  async listSupplierOrders(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("limit") limitRaw?: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const limit = Math.min(Math.max(Number(limitRaw ?? 20), 1), 100);
    return this.workflowService.listSupplierOrders(tenantId, limit);
  }

  @Post("supplier/orders/:orderId/accept")
  async acceptSupplierOrder(
    @Headers("x-api-key") apiKey: string | undefined,
    @Headers("x-human-approval-id") approvalId: string | undefined,
    @Param("orderId") orderId: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!approvalId?.trim()) {
      throw new HttpException("Missing x-human-approval-id header", HttpStatus.FORBIDDEN);
    }
    await this.requireApproval(tenantId, approvalId.trim(), {
      workflow: "Supplier Orders",
      action: "Accept buyer order",
    });
    return this.workflowService.acceptSupplierOrder(tenantId, orderId);
  }

  @Post("workflow/human-approvals")
  async createHumanApproval(
    @Headers("x-api-key") apiKey: string | undefined,
    @Body() body: HumanApprovalRequest,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    if (!body.workflow?.trim() || !body.action?.trim()) {
      throw new HttpException("workflow and action are required", HttpStatus.BAD_REQUEST);
    }
    if (!body.reviewerName?.trim() || !body.reviewerRole?.trim() || !body.note?.trim()) {
      throw new HttpException(
        "reviewerName, reviewerRole, and note are required",
        HttpStatus.BAD_REQUEST,
      );
    }
    const allowedRoles = new Set([
      "buyer_manager",
      "supplier_manager",
      "ops_admin",
      "compliance_officer",
      "finance_controller",
    ]);
    if (!allowedRoles.has(body.reviewerRole.trim())) {
      throw new HttpException(
        "reviewerRole must be one of buyer_manager, supplier_manager, ops_admin, compliance_officer, finance_controller",
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.workflowService.createHumanApproval(tenantId, {
      workflow: body.workflow.trim(),
      action: body.action.trim(),
      reviewerName: body.reviewerName.trim(),
      reviewerRole: body.reviewerRole.trim(),
      note: body.note.trim(),
      approved: Boolean(body.approved),
      runId: body.runId?.trim() || null,
      metadataJson: body.metadata ? JSON.stringify(body.metadata) : null,
    });
  }

  @Get("workflow/human-approvals")
  async listHumanApprovals(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("limit") limitRaw?: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const limit = Math.min(Math.max(Number(limitRaw ?? 50), 1), 200);
    return this.workflowService.listHumanApprovals(tenantId, limit);
  }

  private async requireTenantId(apiKey: string | undefined): Promise<string> {
    if (!apiKey) {
      throw new HttpException("Missing x-api-key header", HttpStatus.UNAUTHORIZED);
    }
    const tenantId = await this.authService.verifyApiKey(apiKey);
    if (!tenantId) {
      throw new HttpException("Invalid or expired API key", HttpStatus.UNAUTHORIZED);
    }
    return tenantId;
  }

  private async requireApproval(
    tenantId: string,
    approvalId: string,
    expected: { workflow: string; action: string },
  ) {
    try {
      await this.workflowService.assertHumanApproval(
        tenantId,
        approvalId,
        expected.workflow,
        expected.action,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Human approval validation failed";
      throw new HttpException(message, HttpStatus.FORBIDDEN);
    }
  }
}
