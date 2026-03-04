import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as unknown as TrpcContext["res"],
  };
}

describe("recommend.generate", () => {
  it("returns a valid configuration for a 6000 budget", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommend.generate({
      budget: 6000,
      useCase: "balanced",
    });

    expect(result.success).toBe(true);
    expect(result.budget).toBe(6000);
    expect(result.total_price).toBeGreaterThan(0);
    expect(result.budget_utilization).toBeGreaterThan(0);

    // Check core components are present
    expect(result.config).toHaveProperty("cpu");
    expect(result.config).toHaveProperty("gpu");
    expect(result.config).toHaveProperty("motherboard");
    expect(result.config).toHaveProperty("ram");
    expect(result.config).toHaveProperty("storage");
    expect(result.config).toHaveProperty("psu");
    expect(result.config).toHaveProperty("cooler");
  });

  it("returns a valid configuration for a high budget (88888)", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommend.generate({
      budget: 88888,
      useCase: "gaming",
    });

    expect(result.success).toBe(true);
    expect(result.budget).toBe(88888);
    expect(result.total_price).toBeGreaterThan(30000);

    // Should include peripherals for high budget
    expect(result.config).toHaveProperty("case");
    expect(result.config).toHaveProperty("monitor");

    // Should pick flagship GPU (RTX 4090)
    expect(result.config.gpu.model).toContain("4090");
    // Should pick flagship CPU
    expect(result.config.cpu.price).toBeGreaterThan(5000);
  });

  it("returns a valid configuration for medium budget (16800)", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommend.generate({
      budget: 16800,
      useCase: "gaming",
    });

    expect(result.success).toBe(true);
    expect(result.budget).toBe(16800);
    expect(result.total_price).toBeLessThanOrEqual(16800);
    expect(result.budget_utilization).toBeGreaterThan(50);

    // For 16800 gaming, GPU should be high-end
    expect(result.config.gpu.price).toBeGreaterThan(2000);
    expect(result.config.cpu.price).toBeGreaterThan(1000);
  });

  it("low budget (3000) does not exceed budget significantly", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommend.generate({
      budget: 3000,
      useCase: "office",
    });

    expect(result.success).toBe(true);
    expect(result.budget).toBe(3000);
    // Core components should be present
    expect(result.config).toHaveProperty("cpu");
    expect(result.config).toHaveProperty("gpu");
    // Total should be reasonable (not wildly over budget)
    expect(result.total_price).toBeLessThan(5000);
  });

  it("peripherals are excluded when budget is tight", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommend.generate({
      budget: 3000,
      useCase: "gaming",
    });

    // Calculate core component total
    const corePrice =
      (result.config.cpu?.price || 0) +
      (result.config.gpu?.price || 0) +
      (result.config.motherboard?.price || 0) +
      (result.config.ram?.price || 0) +
      (result.config.storage?.price || 0) +
      (result.config.psu?.price || 0) +
      (result.config.cooler?.price || 0);

    if (corePrice >= 3000) {
      // If core exceeds budget, no peripherals should be added
      expect(result.config.case).toBeUndefined();
      expect(result.config.monitor).toBeUndefined();
    }
  });

  it("each component has shop_url pointing to JD", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.recommend.generate({
      budget: 8000,
      useCase: "balanced",
    });

    for (const [, item] of Object.entries(result.config)) {
      expect((item as any).shop_url).toBeDefined();
      expect((item as any).shop_url).toContain("search.jd.com");
      expect((item as any).brand).toBeTruthy();
      expect((item as any).model).toBeTruthy();
      expect((item as any).price).toBeGreaterThan(0);
      expect((item as any).specs).toBeTruthy();
    }
  });

  it("gaming use case allocates more budget to GPU", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const gamingResult = await caller.recommend.generate({
      budget: 10000,
      useCase: "gaming",
    });

    const officeResult = await caller.recommend.generate({
      budget: 10000,
      useCase: "office",
    });

    // Gaming GPU should be more expensive than office GPU
    expect(gamingResult.config.gpu.price).toBeGreaterThan(
      officeResult.config.gpu.price
    );
  });

  it("handles all use cases without error", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const useCases = ["gaming", "workstation", "office", "balanced"];

    for (const useCase of useCases) {
      const result = await caller.recommend.generate({
        budget: 10000,
        useCase,
      });
      expect(result.success).toBe(true);
      expect(result.use_case).toBe(useCase);
      expect(result.total_price).toBeGreaterThan(0);
    }
  });

  it("rejects budget below 1000", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.recommend.generate({ budget: 500, useCase: "balanced" })
    ).rejects.toThrow();
  });

  it("rejects budget above 200000", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.recommend.generate({ budget: 300000, useCase: "balanced" })
    ).rejects.toThrow();
  });
});
