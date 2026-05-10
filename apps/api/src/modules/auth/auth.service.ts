import { Inject, Injectable } from "@nestjs/common";
import { createHash, randomBytes } from "crypto";
import { PrismaService } from "../prisma.service.js";

@Injectable()
export class AuthService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async registerTenant(input: { name: string; email: string; plan: "starter" | "pro" | "enterprise" }) {
    const existingTenant = await this.prisma.tenant.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existingTenant) {
      const rawKey = this.issueRawKey(existingTenant.id);
      await this.prisma.apiKey.create({
        data: {
          tenantId: existingTenant.id,
          name: "default",
          keyHash: this.hash(rawKey),
        },
      });

      return { tenantId: existingTenant.id, apiKey: rawKey, existingTenant: true };
    }

    const tenant = await this.prisma.tenant.create({
      data: {
        name: input.name,
        email: input.email,
        plan: input.plan,
      },
    });

    const rawKey = this.issueRawKey(tenant.id);
    await this.prisma.apiKey.create({
      data: {
        tenantId: tenant.id,
        name: "default",
        keyHash: this.hash(rawKey),
      },
    });

    return { tenantId: tenant.id, apiKey: rawKey, existingTenant: false };
  }

  async verifyApiKey(rawKey: string): Promise<string | null> {
    const key = await this.prisma.apiKey.findUnique({
      where: { keyHash: this.hash(rawKey) },
      select: { tenantId: true, active: true },
    });
    if (!key || !key.active) return null;
    await this.prisma.apiKey.updateMany({
      where: { keyHash: this.hash(rawKey) },
      data: { lastUsedAt: new Date() },
    });
    return key.tenantId;
  }

  async getTenant(tenantId: string) {
    return this.prisma.tenant.findUnique({ where: { id: tenantId } });
  }

  async generateApiKey(tenantId: string, name: string) {
    const rawKey = this.issueRawKey(tenantId);
    await this.prisma.apiKey.create({
      data: {
        tenantId,
        name,
        keyHash: this.hash(rawKey),
      },
    });
    return rawKey;
  }

  private hash(value: string): string {
    return createHash("sha256").update(value).digest("hex");
  }

  private issueRawKey(tenantId: string): string {
    return `sk_${tenantId}_${randomBytes(12).toString("hex")}`;
  }
}
