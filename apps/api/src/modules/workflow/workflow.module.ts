import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { WorkflowController } from "./workflow.controller.js";
import { WorkflowService } from "./workflow.service.js";
import { WorkflowWorkerService } from "./workflow.worker.js";

@Module({
  imports: [AuthModule],
  providers: [WorkflowService, WorkflowWorkerService],
  controllers: [WorkflowController],
  exports: [WorkflowService],
})
export class WorkflowModule {}
