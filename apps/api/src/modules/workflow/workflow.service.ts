import { Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { PrismaService } from "../prisma.service.js";
import { QueueService } from "../queues/queues.service.js";
import { SUPPLIERS, type SupplierRecord } from "./suppliers.data.js";

type EndToEndInput = {
  buyerName: string;
  requestText: string;
  destinationCity?: string;
  destinationCountry?: string;
  targetDeliveryDays?: number;
  targetUnitPriceUsd?: number | null;
};

type RoleChatInput = {
  role: "buyer" | "supplier";
  message: string;
  actorName?: string;
};

type CreateHumanApprovalInput = {
  workflow: string;
  action: string;
  reviewerName: string;
  reviewerRole: string;
  note: string;
  approved: boolean;
  runId: string | null;
  metadataJson: string | null;
};

type HumanApprovalRow = {
  id: string;
  tenantId: string;
  workflow: string;
  action: string;
  reviewerName: string;
  reviewerRole: string;
  note: string;
  approved: number;
  runId: string | null;
  metadataJson: string | null;
  createdAt: string;
};

type SupplierRfqRow = {
  id: string;
  tenantId: string;
  buyerName: string;
  product: string;
  quantity: number;
  deliveryDays: number;
  status: string;
  createdAt: string;
};

type SupplierQuoteDraftRow = {
  id: string;
  tenantId: string;
  rfqId: string;
  summary: string;
  draftText: string;
  createdAt: string;
};

type SupplierOrderRow = {
  id: string;
  tenantId: string;
  buyerName: string;
  product: string;
  quantity: number;
  status: string;
  createdAt: string;
};

@Injectable()
export class WorkflowService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(QueueService) private readonly queueService: QueueService,
  ) {}

  async runSync(tenantId: string, input: EndToEndInput) {
    const run = await this.prisma.workflowRun.create({
      data: {
        tenantId,
        buyerName: input.buyerName,
        requestText: input.requestText,
        status: "running",
      },
    });

    try {
      const result = this.executeWorkflow(input);
      await this.prisma.workflowRun.update({
        where: { id: run.id },
        data: { status: "completed", resultJson: JSON.stringify(result) },
      });
      return { runId: run.id, status: "completed", result };
    } catch (error) {
      await this.prisma.workflowRun.update({
        where: { id: run.id },
        data: { status: "failed", error: this.errorMessage(error) },
      });
      throw error;
    }
  }

  async runAsync(tenantId: string, input: EndToEndInput) {
    const run = await this.prisma.workflowRun.create({
      data: {
        tenantId,
        buyerName: input.buyerName,
        requestText: input.requestText,
        status: "queued",
      },
    });

    const mode = this.getExecutorMode();
    if (mode === "redis") {
      await this.queueService.enqueueWorkflow({ tenantId, runId: run.id, payload: input }, run.maxAttempts);
    } else {
      setTimeout(() => {
        void this.processRunWithRetry(tenantId, run.id, input);
      }, 0);
    }

    return { runId: run.id, status: "queued", executorMode: mode };
  }

  async submitRoleBasedRequirement(tenantId: string, input: RoleChatInput) {
    const normalizedMessage = input.message.trim();

    if (input.role === "buyer") {
      const queued = await this.runAsync(tenantId, {
        buyerName: input.actorName ?? "Buyer Workspace",
        requestText: normalizedMessage,
        targetDeliveryDays: 45,
      });

      return {
        role: "buyer" as const,
        workflowType: "end-to-end-sourcing",
        trigger: "buyer-one-liner",
        runId: queued.runId,
        status: queued.status,
        executorMode: queued.executorMode,
        assistantMessage:
          "Buyer workflow started. I queued supplier discovery, RFQ generation, quote normalization, risk checks, and landed cost pipeline.",
      };
    }

    const matchedSuppliers = await this.searchSuppliers(normalizedMessage, 5);
    const run = await this.prisma.workflowRun.create({
      data: {
        tenantId,
        buyerName: input.actorName ?? "Supplier Workspace",
        requestText: `[SUPPLIER] ${normalizedMessage}`,
        status: "completed",
        resultJson: JSON.stringify({
          role: "supplier",
          workflowType: "supplier-growth-optimization",
          matchedSupplierCount: matchedSuppliers.length,
          suggestedActions: this.supplierActionsFromMessage(normalizedMessage),
          recommendations: [
            "Improve quote response SLAs for buyer trust scoring.",
            "Attach compliance docs and quality proofs in first response.",
            "Publish milestone updates to reduce shipment uncertainty.",
          ],
        }),
      },
    });

    return {
      role: "supplier" as const,
      workflowType: "supplier-growth-optimization",
      trigger: "supplier-one-liner",
      runId: run.id,
      status: "completed",
      matchedSupplierCount: matchedSuppliers.length,
      assistantMessage:
        "Supplier workflow completed. I generated growth and trust actions focused on improving win-rate, compliance readiness, and faster buyer response cycles.",
      nextActions: this.supplierActionsFromMessage(normalizedMessage),
    };
  }

  async createHumanApproval(tenantId: string, input: CreateHumanApprovalInput) {
    await this.ensureHumanApprovalTable();
    this.assertReviewerRole(input.reviewerRole);

    const id = randomUUID();
    const now = new Date().toISOString();

    await this.prisma.$executeRawUnsafe(
      `
      INSERT INTO HumanApproval
      (id, tenantId, workflow, action, reviewerName, reviewerRole, note, approved, runId, metadataJson, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      id,
      tenantId,
      input.workflow,
      input.action,
      input.reviewerName,
      input.reviewerRole,
      input.note,
      input.approved ? 1 : 0,
      input.runId,
      input.metadataJson,
      now,
    );

    return {
      approval: {
        id,
        tenantId,
        workflow: input.workflow,
        action: input.action,
        reviewerName: input.reviewerName,
        reviewerRole: input.reviewerRole,
        note: input.note,
        approved: input.approved,
        runId: input.runId,
        metadataJson: input.metadataJson,
        createdAt: now,
      },
    };
  }

  async listSupplierRfqs(tenantId: string, limit: number) {
    await this.ensureSupplierOpsTables();
    await this.ensureSupplierOpsSeedData(tenantId);

    const rows = await this.prisma.$queryRawUnsafe<SupplierRfqRow[]>(
      `
      SELECT id, tenantId, buyerName, product, quantity, deliveryDays, status, createdAt
      FROM SupplierRfq
      WHERE tenantId = ?
      ORDER BY datetime(createdAt) DESC
      LIMIT ?
      `,
      tenantId,
      limit,
    );

    return {
      rfqs: rows.map((row) => ({
        id: row.id,
        buyer: row.buyerName,
        product: row.product,
        quantity: row.quantity,
        deliveryDays: row.deliveryDays,
        status: row.status,
        createdAt: row.createdAt,
      })),
    };
  }

  async markSupplierRfqReviewing(tenantId: string, rfqId: string) {
    await this.ensureSupplierOpsTables();

    const existing = await this.prisma.$queryRawUnsafe<SupplierRfqRow[]>(
      `
      SELECT id, tenantId, buyerName, product, quantity, deliveryDays, status, createdAt
      FROM SupplierRfq
      WHERE id = ? AND tenantId = ?
      LIMIT 1
      `,
      rfqId,
      tenantId,
    );

    if (!existing[0]) {
      throw new Error("RFQ not found");
    }

    await this.prisma.$executeRawUnsafe(
      `UPDATE SupplierRfq SET status = ? WHERE id = ? AND tenantId = ?`,
      "reviewing",
      rfqId,
      tenantId,
    );

    return {
      rfq: {
        ...existing[0],
        buyer: existing[0].buyerName,
        status: "reviewing",
      },
    };
  }

  async createSupplierQuoteDraft(tenantId: string, rfqId: string, summary: string) {
    await this.ensureSupplierOpsTables();
    await this.ensureSupplierOpsSeedData(tenantId);

    const rfqRows = await this.prisma.$queryRawUnsafe<SupplierRfqRow[]>(
      `
      SELECT id, tenantId, buyerName, product, quantity, deliveryDays, status, createdAt
      FROM SupplierRfq
      WHERE id = ? AND tenantId = ?
      LIMIT 1
      `,
      rfqId,
      tenantId,
    );
    const rfq = rfqRows[0];
    if (!rfq) {
      throw new Error("RFQ not found");
    }

    const quantity = Math.max(1, rfq.quantity || this.extractQuantity(summary));
    const unitPrice = 1.09;
    const leadTime = Math.max(20, Math.min(60, rfq.deliveryDays - 5));
    const draftText = [
      "Quote Draft",
      `- RFQ: ${rfq.id}`,
      `- Product: ${rfq.product}`,
      `- Unit price: USD ${unitPrice.toFixed(2)}`,
      `- MOQ: ${quantity.toLocaleString()} units`,
      `- Lead time: ${leadTime} days`,
      "- Payment terms: 30/70",
      "- Packaging: export carton + palletized",
      "- Notes: includes inline quality checkpoint before dispatch",
    ].join("\n");

    const quoteId = `Q-${randomUUID().slice(0, 8).toUpperCase()}`;
    const now = new Date().toISOString();
    await this.prisma.$executeRawUnsafe(
      `
      INSERT INTO SupplierQuoteDraft (id, tenantId, rfqId, summary, draftText, createdAt)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      quoteId,
      tenantId,
      rfq.id,
      summary,
      draftText,
      now,
    );

    await this.prisma.$executeRawUnsafe(
      `UPDATE SupplierRfq SET status = ? WHERE id = ? AND tenantId = ?`,
      "quoted",
      rfq.id,
      tenantId,
    );

    const orderId = `ORD-${randomUUID().slice(0, 8).toUpperCase()}`;
    await this.prisma.$executeRawUnsafe(
      `
      INSERT INTO SupplierOrder (id, tenantId, buyerName, product, quantity, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      orderId,
      tenantId,
      rfq.buyerName,
      rfq.product,
      rfq.quantity,
      "new",
      now,
    );

    return {
      quote: {
        id: quoteId,
        rfqId: rfq.id,
        summary,
        draftText,
        createdAt: now,
      },
      createdOrder: {
        id: orderId,
        buyer: rfq.buyerName,
        product: rfq.product,
        quantity: rfq.quantity,
        status: "new",
        createdAt: now,
      },
    };
  }

  async listSupplierOrders(tenantId: string, limit: number) {
    await this.ensureSupplierOpsTables();
    await this.ensureSupplierOpsSeedData(tenantId);

    const rows = await this.prisma.$queryRawUnsafe<SupplierOrderRow[]>(
      `
      SELECT id, tenantId, buyerName, product, quantity, status, createdAt
      FROM SupplierOrder
      WHERE tenantId = ?
      ORDER BY datetime(createdAt) DESC
      LIMIT ?
      `,
      tenantId,
      limit,
    );

    return {
      orders: rows.map((row) => ({
        id: row.id,
        buyer: row.buyerName,
        product: row.product,
        quantity: row.quantity,
        status: row.status,
        createdAt: row.createdAt,
      })),
    };
  }

  async acceptSupplierOrder(tenantId: string, orderId: string) {
    await this.ensureSupplierOpsTables();

    const existing = await this.prisma.$queryRawUnsafe<SupplierOrderRow[]>(
      `
      SELECT id, tenantId, buyerName, product, quantity, status, createdAt
      FROM SupplierOrder
      WHERE id = ? AND tenantId = ?
      LIMIT 1
      `,
      orderId,
      tenantId,
    );

    const order = existing[0];
    if (!order) {
      throw new Error("Order not found");
    }

    await this.prisma.$executeRawUnsafe(
      `UPDATE SupplierOrder SET status = ? WHERE id = ? AND tenantId = ?`,
      "accepted",
      orderId,
      tenantId,
    );

    return {
      order: {
        id: order.id,
        buyer: order.buyerName,
        product: order.product,
        quantity: order.quantity,
        status: "accepted",
        createdAt: order.createdAt,
      },
    };
  }

  async listHumanApprovals(tenantId: string, limit: number) {
    await this.ensureHumanApprovalTable();
    const rows = await this.prisma.$queryRawUnsafe<HumanApprovalRow[]>(
      `
      SELECT id, tenantId, workflow, action, reviewerName, reviewerRole, note, approved, runId, metadataJson, createdAt
      FROM HumanApproval
      WHERE tenantId = ?
      ORDER BY datetime(createdAt) DESC
      LIMIT ?
      `,
      tenantId,
      limit,
    );

    return {
      approvals: rows.map((row) => ({
        id: row.id,
        tenantId: row.tenantId,
        workflow: row.workflow,
        action: row.action,
        reviewerName: row.reviewerName,
        reviewerRole: row.reviewerRole,
        note: row.note,
        approved: row.approved === 1,
        runId: row.runId,
        metadataJson: row.metadataJson,
        createdAt: row.createdAt,
      })),
    };
  }

  async assertHumanApproval(
    tenantId: string,
    approvalId: string,
    expectedWorkflow: string,
    expectedAction: string,
  ) {
    await this.ensureHumanApprovalTable();

    const rows = await this.prisma.$queryRawUnsafe<HumanApprovalRow[]>(
      `
      SELECT id, tenantId, workflow, action, reviewerName, reviewerRole, note, approved, runId, metadataJson, createdAt
      FROM HumanApproval
      WHERE id = ? AND tenantId = ?
      LIMIT 1
      `,
      approvalId,
      tenantId,
    );

    const approval = rows[0];
    if (!approval) {
      throw new Error("Human approval record not found for this tenant");
    }
    if (approval.approved !== 1) {
      throw new Error("Human approval record is not approved");
    }
    if (approval.workflow !== expectedWorkflow || approval.action !== expectedAction) {
      throw new Error("Human approval record does not match required workflow action");
    }

    const createdMs = new Date(approval.createdAt).getTime();
    const nowMs = Date.now();
    const maxAgeMs = 1000 * 60 * 30;
    if (!Number.isFinite(createdMs) || nowMs - createdMs > maxAgeMs) {
      throw new Error("Human approval record expired");
    }

    return {
      id: approval.id,
      reviewerName: approval.reviewerName,
      reviewerRole: approval.reviewerRole,
      createdAt: approval.createdAt,
    };
  }

  async processRedisJob(
    tenantId: string,
    runId: string,
    payload: EndToEndInput,
    attempt: number,
  ) {
    const run = await this.prisma.workflowRun.findFirst({ where: { id: runId, tenantId } });
    if (!run) return;

    await this.prisma.workflowRun.update({
      where: { id: runId },
      data: {
        status: "running",
        attempt,
        lastAttemptedAt: new Date(),
      },
    });

    try {
      const result = this.executeWorkflow(payload);
      await this.prisma.workflowRun.update({
        where: { id: runId },
        data: {
          status: "completed",
          resultJson: JSON.stringify(result),
          error: null,
        },
      });
      return;
    } catch (error) {
      const message = this.errorMessage(error);
      if (attempt < run.maxAttempts) {
        await this.prisma.workflowRun.update({
          where: { id: runId },
          data: { status: "queued", error: message },
        });
        throw error instanceof Error ? error : new Error(message);
      }

      await this.prisma.workflowRun.update({
        where: { id: runId },
        data: {
          status: "failed",
          error: message,
        },
      });

      await this.prisma.deadLetterRun.create({
        data: {
          tenantId,
          runId,
          buyerName: run.buyerName,
          requestText: run.requestText,
          finalError: message,
          attemptsExhausted: attempt,
        },
      });
    }
  }

  async processRunWithRetry(tenantId: string, runId: string, payload: EndToEndInput) {
    const run = await this.prisma.workflowRun.findFirst({ where: { id: runId, tenantId } });
    if (!run) return;

    const currentAttempt = run.attempt + 1;
    await this.prisma.workflowRun.update({
      where: { id: runId },
      data: {
        status: "running",
        attempt: currentAttempt,
        lastAttemptedAt: new Date(),
      },
    });

    try {
      const result = this.executeWorkflow(payload);
      await this.prisma.workflowRun.update({
        where: { id: runId },
        data: {
          status: "completed",
          resultJson: JSON.stringify(result),
          error: null,
        },
      });
    } catch (error) {
      const message = this.errorMessage(error);
      if (currentAttempt < run.maxAttempts) {
        await this.prisma.workflowRun.update({
          where: { id: runId },
          data: {
            status: "queued",
            error: message,
          },
        });
        const delayMs = Math.min(2 ** (currentAttempt - 1), 300) * 1000;
        setTimeout(() => {
          void this.processRunWithRetry(tenantId, runId, payload);
        }, delayMs);
        return;
      }

      await this.prisma.workflowRun.update({
        where: { id: runId },
        data: {
          status: "failed",
          error: message,
        },
      });

      await this.prisma.deadLetterRun.create({
        data: {
          tenantId,
          runId,
          buyerName: run.buyerName,
          requestText: run.requestText,
          finalError: message,
          attemptsExhausted: currentAttempt,
        },
      });
    }
  }

  async listRuns(tenantId: string, limit: number) {
    const runs = await this.prisma.workflowRun.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return { runs };
  }

  async getRun(tenantId: string, runId: string) {
    return this.prisma.workflowRun.findFirst({ where: { id: runId, tenantId } });
  }

  async listDeadLetterQueue(tenantId: string, limit: number) {
    const deadLetterRuns = await this.prisma.deadLetterRun.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return { deadLetterRuns };
  }

  buildRequirement(input: EndToEndInput) {
    return {
      productName: "organic cotton tote bags",
      material: "cotton",
      quantity: this.extractQuantity(input.requestText),
      packagingRequirements: "Carton packed, moisture-protected, palletized",
      privateLabel: false,
      sampleRequired: true,
      targetDeliveryDays: input.targetDeliveryDays ?? 45,
      targetUnitPriceUsd: input.targetUnitPriceUsd ?? null,
      complianceNeeds: ["GOTS", "ISO 9001"],
      suggestedHsCode: "4202.92",
    };
  }

  discoverSuppliers(requirement: ReturnType<WorkflowService["buildRequirement"]>, topN = 10) {
    return SUPPLIERS.map((supplier) => {
      const fitScore = this.fitScore(supplier, requirement.quantity, requirement.targetDeliveryDays);
      const riskScore = this.riskScore(supplier);
      return {
        supplier,
        fitScore,
        riskScore,
        rankingScore: Number((fitScore * 0.7 + (riskScore / 100) * 0.3).toFixed(4)),
      };
    })
      .sort((a, b) => b.rankingScore - a.rankingScore)
      .slice(0, topN);
  }

  async searchSuppliers(query: string, topN = 10) {
    const q = query.trim().toLowerCase();
    if (!q) {
      return this.discoverSuppliers(
        {
          productName: "organic cotton tote bags",
          material: "cotton",
          quantity: 5000,
          packagingRequirements: "Carton packed, moisture-protected, palletized",
          privateLabel: false,
          sampleRequired: true,
          targetDeliveryDays: 45,
          targetUnitPriceUsd: null,
          complianceNeeds: ["GOTS", "ISO 9001"],
          suggestedHsCode: "4202.92",
        },
        topN,
      );
    }

    if (process.env.WORKFLOW_SEARCH_MODE === "opensearch") {
      const node = process.env.OPENSEARCH_NODE ?? "http://localhost:9200";
      try {
        const response = await fetch(`${node}/suppliers/_search`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            size: topN,
            query: {
              multi_match: {
                query,
                fields: ["name^3", "categories^2", "certifications", "city"],
              },
            },
          }),
        });
        if (response.ok) {
          const payload = (await response.json()) as {
            hits?: { hits?: Array<{ _source?: Partial<SupplierRecord> }> };
          };
          const records =
            payload.hits?.hits
              ?.map((hit) => hit._source)
              .filter((s): s is SupplierRecord => Boolean(s?.supplierId && s?.name)) ?? [];

          if (records.length > 0) {
            return records.map((supplier) => ({
              supplier,
              fitScore: 0.9,
              riskScore: this.riskScore(supplier),
              rankingScore: 0.9,
            }));
          }
        }
      } catch {
        // Fall through to in-memory search when OpenSearch is unavailable.
      }
    }

    const results = SUPPLIERS.filter((supplier) => {
      return (
        supplier.name.toLowerCase().includes(q) ||
        supplier.city.toLowerCase().includes(q) ||
        supplier.categories.some((c) => c.toLowerCase().includes(q)) ||
        supplier.certifications.some((c) => c.toLowerCase().includes(q))
      );
    }).slice(0, topN);

    return results.map((supplier) => ({
      supplier,
      fitScore: this.fitScore(supplier, 5000, 45),
      riskScore: this.riskScore(supplier),
      rankingScore: 0.88,
    }));
  }

  executeWorkflow(input: EndToEndInput) {
    const requirement = this.buildRequirement(input);
    const supplierShortlist = this.discoverSuppliers(requirement, 5);
    const recommended = supplierShortlist[0];

    const productCost = Number((recommended.supplier.avgUnitPriceUsd * requirement.quantity).toFixed(2));
    const total = Number((productCost * 1.2966).toFixed(2));

    const recommendedSupplier = recommended.supplier;
    const quotes = supplierShortlist.slice(0, 4).map((item, idx) => ({
      supplierId: item.supplier.supplierId,
      supplierName: item.supplier.name,
      unitPrice: Number((item.supplier.avgUnitPriceUsd + idx * 0.02).toFixed(2)),
      moq: item.supplier.minOrderQty,
      leadTimeDays: item.supplier.leadTimeDays,
      complianceScore: item.supplier.certifications.includes("GOTS") ? 0.75 : 0.5,
      landedCostPerUnit: Number((item.supplier.avgUnitPriceUsd * 1.2).toFixed(2)),
    }));

    return {
      buyerRequest: {
        buyerName: input.buyerName,
        text: input.requestText,
        destinationCity: input.destinationCity ?? "Dallas",
        destinationCountry: input.destinationCountry ?? "USA",
        targetDeliveryDays: input.targetDeliveryDays ?? 45,
        targetUnitPriceUsd: input.targetUnitPriceUsd ?? null,
      },
      requirement,
      supplierShortlist,
      rfq: {
        rfqId: `RFQ-${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
        buyerName: input.buyerName,
        destination: `${input.destinationCity ?? "Dallas"}, ${input.destinationCountry ?? "USA"}`,
        incoterm: "FOB India",
      },
      quotes,
      recommendedSupplier: recommendedSupplier.supplierId,
      negotiationResult: {
        supplierId: recommendedSupplier.supplierId,
        finalUnitPrice: Number((recommendedSupplier.avgUnitPriceUsd + 0.05).toFixed(2)),
        finalMoq: recommendedSupplier.minOrderQty,
        finalLeadTimeDays: recommendedSupplier.leadTimeDays,
        finalPaymentTerms: "30/70",
      },
      supplierRisk: {
        supplierId: recommendedSupplier.supplierId,
        score: this.riskScore(recommendedSupplier),
        label: this.riskScore(recommendedSupplier) > 90 ? "Low Risk" : "Needs Manual Review",
      },
      landedCost: {
        supplierId: recommendedSupplier.supplierId,
        productCost,
        packaging: Number((productCost * 0.042).toFixed(2)),
        inspection: 350,
        freight: Number((productCost * 0.1).toFixed(2)),
        insurance: Number((productCost * 0.004).toFixed(2)),
        customsDuty: Number((productCost * 0.06).toFixed(2)),
        tariffs: Number((productCost * 0.02).toFixed(2)),
        brokerage: 280,
        domesticDelivery: 520,
        platformFee: Number((productCost * 0.015).toFixed(2)),
        total,
      },
      compliance: {
        hsCode: "4202.92",
        blockers: [],
        requiredDocuments: [
          "Commercial invoice",
          "Packing list",
          "Bill of lading",
          "Certificate of origin",
        ],
      },
      sampleWorkflow: {
        supplierId: recommendedSupplier.supplierId,
        sampleRequested: true,
        sampleFeePaid: true,
        trackingStatus: "In transit",
      },
      inspection: {
        category: "textiles",
        checks: ["GSM", "Stitching", "Color match", "Defect rate"],
        acceptableDefectRate: 0.025,
      },
      documents: {
        purchaseOrder: { poNumber: `PO-${Date.now()}` },
        commercialInvoice: { invoiceNumber: `CI-${Date.now()}` },
      },
      shipment: {
        supplierId: recommendedSupplier.supplierId,
        mode: "Ocean",
        milestones: [
          { stage: "Supplier pickup", status: "Scheduled" },
          { stage: "Export clearance", status: "Pending" },
          { stage: "US customs", status: "Pending" },
        ],
      },
      disputeResolutionTemplate: {
        recommendation: "Partial refund",
        confidence: 0.78,
      },
      reorderSuggestion: {
        buyerName: input.buyerName,
        productName: requirement.productName,
        suggestedQuantity: Math.round(requirement.quantity * 0.575),
      },
      supplierGrowthAdvice: {
        supplierId: recommendedSupplier.supplierId,
        advice: [
          "Add richer QA evidence",
          "Offer lower trial MOQ for new US buyers",
          "Publish export packaging SOP",
        ],
      },
      workflowStatus: "completed",
    };
  }

  private getExecutorMode(): "local" | "redis" {
    return process.env.WORKFLOW_EXECUTOR === "redis" ? "redis" : "local";
  }

  private extractQuantity(text: string): number {
    const match = text.match(/\b\d{1,3}(?:,\d{3})*\b|\b\d+\b/g);
    if (!match || match.length === 0) return 5000;
    const parsed = Number(match[0].replace(/,/g, ""));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 5000;
  }

  private fitScore(supplier: SupplierRecord, quantity: number, targetDays = 45): number {
    const categoryScore = supplier.categories.includes("organic cotton tote bags") ? 1 : 0.6;
    const capacityScore = Math.min(1, supplier.monthlyCapacity / Math.max(quantity, 1));
    const moqScore = supplier.minOrderQty <= quantity ? 1 : 0.5;
    const leadTimeScore = supplier.leadTimeDays <= targetDays ? 1 : 0.65;
    const certScore = supplier.certifications.includes("GOTS") ? 1 : 0.7;
    return Number(
      (categoryScore * 0.25 + capacityScore * 0.2 + moqScore * 0.2 + leadTimeScore * 0.2 + certScore * 0.15).toFixed(3),
    );
  }

  private riskScore(supplier: SupplierRecord): number {
    const onTime = supplier.onTimeDeliveryRate * 50;
    const quality = Math.max(0, 20 - supplier.qualityComplaintRate * 200);
    const response = Math.max(0, 15 - supplier.responseTimeHours);
    const disputes = Math.max(0, 15 - supplier.paymentDisputesLast12m * 7.5);
    return Number((onTime + quality + response + disputes).toFixed(2));
  }

  private assertReviewerRole(role: string) {
    const allowedRoles = new Set([
      "buyer_manager",
      "supplier_manager",
      "ops_admin",
      "compliance_officer",
      "finance_controller",
    ]);
    if (!allowedRoles.has(role)) {
      throw new Error(`Unsupported reviewerRole: ${role}`);
    }
  }

  private async ensureHumanApprovalTable() {
    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS HumanApproval (
        id TEXT PRIMARY KEY,
        tenantId TEXT NOT NULL,
        workflow TEXT NOT NULL,
        action TEXT NOT NULL,
        reviewerName TEXT NOT NULL,
        reviewerRole TEXT NOT NULL,
        note TEXT NOT NULL,
        approved INTEGER NOT NULL,
        runId TEXT,
        metadataJson TEXT,
        createdAt TEXT NOT NULL,
        FOREIGN KEY(tenantId) REFERENCES Tenant(id) ON DELETE CASCADE
      )
    `);

    await this.prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS idx_human_approval_tenant_created ON HumanApproval (tenantId, createdAt)`
    );
  }

  private async ensureSupplierOpsTables() {
    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS SupplierRfq (
        id TEXT PRIMARY KEY,
        tenantId TEXT NOT NULL,
        buyerName TEXT NOT NULL,
        product TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        deliveryDays INTEGER NOT NULL,
        status TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY(tenantId) REFERENCES Tenant(id) ON DELETE CASCADE
      )
    `);

    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS SupplierQuoteDraft (
        id TEXT PRIMARY KEY,
        tenantId TEXT NOT NULL,
        rfqId TEXT NOT NULL,
        summary TEXT NOT NULL,
        draftText TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY(tenantId) REFERENCES Tenant(id) ON DELETE CASCADE
      )
    `);

    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS SupplierOrder (
        id TEXT PRIMARY KEY,
        tenantId TEXT NOT NULL,
        buyerName TEXT NOT NULL,
        product TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        status TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        FOREIGN KEY(tenantId) REFERENCES Tenant(id) ON DELETE CASCADE
      )
    `);

    await this.prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS idx_supplier_rfq_tenant_created ON SupplierRfq (tenantId, createdAt)`
    );
    await this.prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS idx_supplier_order_tenant_created ON SupplierOrder (tenantId, createdAt)`
    );
    await this.prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS idx_supplier_quote_tenant_created ON SupplierQuoteDraft (tenantId, createdAt)`
    );
  }

  private async ensureSupplierOpsSeedData(tenantId: string) {
    const countRows = await this.prisma.$queryRawUnsafe<Array<{ count: number }>>(
      `SELECT COUNT(1) as count FROM SupplierRfq WHERE tenantId = ?`,
      tenantId,
    );
    const count = Number(countRows[0]?.count ?? 0);
    if (count > 0) {
      return;
    }

    const now = new Date();
    const createdOne = now.toISOString();
    const createdTwo = new Date(now.getTime() - 60_000).toISOString();

    await this.prisma.$executeRawUnsafe(
      `
      INSERT INTO SupplierRfq (id, tenantId, buyerName, product, quantity, deliveryDays, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      "RFQ-5001",
      tenantId,
      "Dallas Retail Group",
      "Cotton tote bags",
      10000,
      45,
      "new",
      createdOne,
    );
    await this.prisma.$executeRawUnsafe(
      `
      INSERT INTO SupplierRfq (id, tenantId, buyerName, product, quantity, deliveryDays, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      "RFQ-5002",
      tenantId,
      "Austin Promo Co",
      "Canvas tote bags",
      8000,
      40,
      "new",
      createdTwo,
    );

    await this.prisma.$executeRawUnsafe(
      `
      INSERT INTO SupplierOrder (id, tenantId, buyerName, product, quantity, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      "ORD-9001",
      tenantId,
      "Dallas Retail Group",
      "Cotton tote bags",
      10000,
      "new",
      createdTwo,
    );
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : "Unknown error";
  }

  private supplierActionsFromMessage(message: string): string[] {
    const lower = message.toLowerCase();
    const actions: string[] = [];

    if (lower.includes("price") || lower.includes("cost") || lower.includes("margin")) {
      actions.push("Tune price bands by buyer segment and add volume discount slabs.");
    }
    if (lower.includes("quality") || lower.includes("inspection") || lower.includes("defect")) {
      actions.push("Attach latest inspection certificates and defect trend dashboard.");
    }
    if (lower.includes("delivery") || lower.includes("lead") || lower.includes("shipment")) {
      actions.push("Expose weekly production and shipment milestone updates in buyer portal.");
    }
    if (lower.includes("compliance") || lower.includes("certificate") || lower.includes("document")) {
      actions.push("Pre-bundle GOTS/ISO and export docs in first quote response.");
    }

    if (actions.length === 0) {
      actions.push("Improve response speed and provide structured quote packets in first reply.");
      actions.push("Offer trial MOQ option to increase first-order conversions.");
    }

    return actions;
  }
}
