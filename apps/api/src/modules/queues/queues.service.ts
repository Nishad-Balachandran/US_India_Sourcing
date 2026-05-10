import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { Queue } from "bullmq";
import { Redis } from "ioredis";

@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly isRedisMode = process.env.WORKFLOW_EXECUTOR === "redis";
  private readonly connection = this.isRedisMode
    ? new Redis(process.env.REDIS_URL ?? "redis://localhost:6379")
    : null;
  private readonly workflowQueue = this.connection
    ? new Queue("workflow", { connection: this.connection })
    : null;

  async enqueueWorkflow(payload: Record<string, unknown>, attempts = 3) {
    if (!this.workflowQueue) {
      throw new Error("Redis queue is disabled. Set WORKFLOW_EXECUTOR=redis to enqueue jobs.");
    }
    const job = await this.workflowQueue.add("run-workflow", payload, {
      attempts,
      backoff: { type: "exponential", delay: 2000 },
      removeOnComplete: true,
      removeOnFail: false,
    });
    return { jobId: job.id };
  }

  getConnection() {
    if (!this.connection) {
      throw new Error("Redis connection is not available in local executor mode.");
    }
    return this.connection;
  }

  async onModuleDestroy() {
    if (this.workflowQueue) {
      await this.workflowQueue.close();
    }
    if (this.connection) {
      await this.connection.quit();
    }
  }
}
