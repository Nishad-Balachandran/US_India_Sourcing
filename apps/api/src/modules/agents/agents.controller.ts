import { Body, Controller, Inject, Post } from "@nestjs/common";
import { AgentsService } from "./agents.service.js";

@Controller("agents")
export class AgentsController {
  constructor(@Inject(AgentsService) private readonly agentsService: AgentsService) {}

  @Post("run")
  run(@Body() body: { tenantId: string; requestText: string }) {
    return this.agentsService.runSourcingGraph(body);
  }
}
