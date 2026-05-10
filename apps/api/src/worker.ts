import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./modules/app.module.js";

async function bootstrapWorker() {
  process.env.WORKFLOW_EXECUTOR = "redis";
  await NestFactory.createApplicationContext(AppModule);
  // Keep process alive; WorkflowWorkerService handles BullMQ subscriptions.
  // eslint-disable-next-line no-console
  console.log("Workflow worker started in redis mode");
}

bootstrapWorker();
