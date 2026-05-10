import {
  Body,
  Controller,
  Get,
  Headers,
  HttpException,
  HttpStatus,
  Inject,
  Post,
  Query,
} from "@nestjs/common";
import { AuthService } from "./auth.service.js";

@Controller("tenants")
export class AuthController {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  @Post("register")
  async register(
    @Body() body: { name: string; email: string; plan?: "starter" | "pro" | "enterprise" },
  ) {
    return this.authService.registerTenant({
      name: body.name,
      email: body.email,
      plan: body.plan ?? "starter",
    });
  }

  @Get("me")
  async me(@Headers("x-api-key") apiKey: string | undefined) {
    const tenantId = await this.requireTenantId(apiKey);
    const tenant = await this.authService.getTenant(tenantId);
    if (!tenant) {
      throw new HttpException("Tenant not found", HttpStatus.NOT_FOUND);
    }
    return tenant;
  }

  @Post("keys/generate")
  async generateKey(
    @Headers("x-api-key") apiKey: string | undefined,
    @Query("name") name?: string,
  ) {
    const tenantId = await this.requireTenantId(apiKey);
    const generated = await this.authService.generateApiKey(tenantId, name ?? "api-key");
    return { apiKey: generated, name: name ?? "api-key" };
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
}
