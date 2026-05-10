import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller.js";
import { PrismaModule } from "./prisma.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { PaymentsModule } from "./payments/payments.module.js";
import { QueuesModule } from "./queues/queues.module.js";
import { AgentsModule } from "./agents/agents.module.js";
import { WorkflowModule } from "./workflow/workflow.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ["apps/api/.env", ".env"],
    }),
    PrismaModule,
    AuthModule,
    PaymentsModule,
    QueuesModule,
    AgentsModule,
    WorkflowModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
