import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Worker } from "bullmq";
import { QueueService } from "../queues/queues.service.js";
import { WorkflowService } from "./workflow.service.js";

type WorkflowJobPayload = {
  tenantId: string;
  runId: string;
  payload: {
    buyerName: string;
    requestText: string;
    destinationCity?: string;
    destinationCountry?: string;
    targetDeliveryDays?: number;
    targetUnitPriceUsd?: number | null;
  };
};

@Injectable()
export class WorkflowWorkerService implements OnModuleInit, OnModuleDestroy {
  private worker: Worker | null = null;

  constructor(
    @Inject(QueueService) private readonly queueService: QueueService,
    @Inject(WorkflowService) private readonly workflowService: WorkflowService,
  ) {}

  onModuleInit() {
    if (process.env.WORKFLOW_EXECUTOR !== "redis") return;

    this.worker = new Worker<WorkflowJobPayload>(
      "workflow",
      async (job) => {
        const attempt = (job.attemptsMade ?? 0) + 1;
        await this.workflowService.processRedisJob(
          job.data.tenantId,
          job.data.runId,
          job.data.payload,
          attempt,
        );
      },
      { connection: this.queueService.getConnection() },
    );
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
  }
}
