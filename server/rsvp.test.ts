import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

// Generate unique names to avoid conflicts from previous test runs
function uniqueName(baseName: string): string {
  return `${baseName}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

describe("RSVP Router", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeEach(() => {
    const ctx = createPublicContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("rsvp.create", () => {
    it("should create a new RSVP with valid data", async () => {
      const name = uniqueName("María García");
      const result = await caller.rsvp.create({
        guestName: name,
        isAttending: true,
        numberOfCompanions: 0,
        comment: "Excited to celebrate!",
      });

      expect(result).toBeDefined();
      expect(result?.guestName).toBe(name);
      expect(result?.isAttending).toBe(true);
      expect(result?.numberOfCompanions).toBe(0);
    });

    it("should create RSVP with companions", async () => {
      const name = uniqueName("Juan Pérez");
      const result = await caller.rsvp.create({
        guestName: name,
        isAttending: true,
        numberOfCompanions: 2,
        companions: [
          { type: "child", comment: "Mi hijo" },
          { type: "adult", comment: "Mi esposa" },
        ],
      });

      expect(result).toBeDefined();
      expect(result?.numberOfCompanions).toBe(2);
      expect(result?.companions).toHaveLength(2);
      expect(result?.companions[0]?.type).toBe("child");
      expect(result?.companions[1]?.type).toBe("adult");
    });

    it("should reject duplicate guest names", async () => {
      const name = uniqueName("Ana López");
      await caller.rsvp.create({
        guestName: name,
        isAttending: true,
        numberOfCompanions: 0,
      });

      try {
        await caller.rsvp.create({
          guestName: name,
          isAttending: false,
          numberOfCompanions: 0,
        });
        expect.fail("Should have thrown an error for duplicate name");
      } catch (error: any) {
        expect(error.message).toContain("already exists");
      }
    });

    it("should reject when numberOfCompanions > 0 but no companions provided", async () => {
      const name = uniqueName("Carlos Ruiz");
      try {
        await caller.rsvp.create({
          guestName: name,
          isAttending: true,
          numberOfCompanions: 2,
          companions: [],
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("Companions must be specified");
      }
    });

    it("should reject empty guest name", async () => {
      try {
        await caller.rsvp.create({
          guestName: "",
          isAttending: true,
          numberOfCompanions: 0,
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.message).toContain("required");
      }
    });
  });

  describe("rsvp.list", () => {
    it("should return list with created RSVPs", async () => {
      const name1 = uniqueName("Sofia Martínez");
      const name2 = uniqueName("Diego Torres");
      
      await caller.rsvp.create({
        guestName: name1,
        isAttending: true,
        numberOfCompanions: 0,
      });

      await caller.rsvp.create({
        guestName: name2,
        isAttending: false,
        numberOfCompanions: 0,
      });

      const result = await caller.rsvp.list();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThanOrEqual(2);
      
      const names = result.map((r) => r.guestName);
      expect(names).toContain(name1);
      expect(names).toContain(name2);
    });
  });

  describe("rsvp.update", () => {
    it("should update an existing RSVP", async () => {
      const name = uniqueName("Elena Sánchez");
      const created = await caller.rsvp.create({
        guestName: name,
        isAttending: true,
        numberOfCompanions: 0,
        comment: "Original comment",
      });

      if (!created?.id) throw new Error("No ID returned");

      const updated = await caller.rsvp.update({
        id: created.id,
        comment: "Updated comment",
        isAttending: false,
      });

      expect(updated?.comment).toBe("Updated comment");
      expect(updated?.isAttending).toBe(false);
      expect(updated?.guestName).toBe(name);
    });

    it("should update companions", async () => {
      const name = uniqueName("Roberto Flores");
      const created = await caller.rsvp.create({
        guestName: name,
        isAttending: true,
        numberOfCompanions: 1,
        companions: [{ type: "child" }],
      });

      if (!created?.id) throw new Error("No ID returned");

      const updated = await caller.rsvp.update({
        id: created.id,
        numberOfCompanions: 2,
        companions: [
          { type: "child", comment: "Hijo" },
          { type: "adult", comment: "Esposa" },
        ],
      });

      expect(updated?.numberOfCompanions).toBe(2);
      expect(updated?.companions).toHaveLength(2);
    });

    it("should reject duplicate name when updating (different RSVP)", async () => {
      const name1 = uniqueName("Lucia Gómez");
      const name2 = uniqueName("Patricia Ramos");
      
      const rsvp1 = await caller.rsvp.create({
        guestName: name1,
        isAttending: true,
        numberOfCompanions: 0,
      });

      const rsvp2 = await caller.rsvp.create({
        guestName: name2,
        isAttending: true,
        numberOfCompanions: 0,
      });

      if (!rsvp2?.id) throw new Error("No ID returned");

      try {
        await caller.rsvp.update({
          id: rsvp2.id,
          guestName: name1,
        });
        expect.fail("Should have thrown an error for duplicate name");
      } catch (error: any) {
        expect(error.message).toContain("already exists");
      }
    });
  });

  describe("rsvp.delete", () => {
    it("should delete an RSVP", async () => {
      const name = uniqueName("Valentina Morales");
      const created = await caller.rsvp.create({
        guestName: name,
        isAttending: true,
        numberOfCompanions: 0,
      });

      if (!created?.id) throw new Error("No ID returned");

      const result = await caller.rsvp.delete({ id: created.id });
      expect(result.success).toBe(true);

      const list = await caller.rsvp.list();
      const found = list.find((r) => r.id === created.id);
      expect(found).toBeUndefined();
    });
  });
});
