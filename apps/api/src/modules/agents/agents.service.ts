import { Injectable } from "@nestjs/common";

@Injectable()
export class AgentsService {
  async runSourcingGraph(input: { tenantId: string; requestText: string }) {
    return {
      tenantId: input.tenantId,
      stage: "queued",
      framework: "langgraph-or-openai-agents-sdk",
      message: "Wire this method to your selected agent runtime.",
    };
  }
}
