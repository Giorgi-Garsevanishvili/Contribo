import {
  ForbiddenError,
  NotFoundError,
  UnauthenticatedError,
} from "@/lib/authz/errors";
import {
  requireAnyPermission,
  requirePermission,
  requireQirvex,
} from "@/lib/authz/require-permission";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  allowedUserFindUnique: vi.fn(),
  positionHistoryFindMany: vi.fn(),
  positionHistoryUpdateMany: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: mocks.auth,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: mocks.transaction,
    allowedUser: {
      findUnique: mocks.allowedUserFindUnique,
    },
    positionHistory: {
      findMany: mocks.positionHistoryFindMany,
      updateMany: mocks.positionHistoryUpdateMany,
    },
  },
}));

function superActor({
  roles = ["ADMIN"],
  positions = ["HR MANAGER"],
  regionId = "region-riga",
  regionStatus = "ACTIVE",
  emptyList = false,
}: {
  roles?: string[];
  positions?: string[];
  regionId?: string;
  regionStatus?: string;
  email?: string;
  emptyList?: boolean;
} = {}) {
  mocks.auth.mockResolvedValue({ user: { email: "  Person@Example.COM " } });

  mocks.allowedUserFindUnique.mockResolvedValue(
    emptyList
      ? {}
      : {
          id: "allowed-1",
          email: "person@example.com",
          userId: "user-1",
          regionId,
          region: regionId ? { id: regionId, status: regionStatus } : null,
          roles: roles.map((name) => ({ role: { name } })),
          user: {
            id: "user-1",
            deleted: false,
            deletedAt: null,
          },
        },
  );

  mocks.positionHistoryFindMany.mockResolvedValue(
    positions.map((name) => ({ position: { name } })),
  );
}

describe("require-permission functionalities", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.positionHistoryUpdateMany.mockResolvedValue({ count: 0 });

    mocks.transaction.mockImplementation(
      async (
        callback: (tx: {
          positionHistory: {
            updateMany: typeof mocks.positionHistoryUpdateMany;
            findMany: typeof mocks.positionHistoryFindMany;
          };
        }) => Promise<unknown>,
      ) =>
        callback({
          positionHistory: {
            updateMany: mocks.positionHistoryUpdateMany,
            findMany: mocks.positionHistoryFindMany,
          },
        }),
    );
  });

  describe("-> requirePermission() Cases", () => {
    it("returns normalized email", async () => {
      superActor();

      await requirePermission("hr.view");

      // The session email was normalized before the database lookup
      expect(mocks.allowedUserFindUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { email: "person@example.com" } }),
      );
    });

    it("allows ADMIN with the correct active position", async () => {
      superActor();

      const actor = await requirePermission("hr.view");

      expect(actor.regionId).toBe("region-riga");
      expect(actor.positions).toEqual(["HR MANAGER"]);
      expect(actor.permissions.has("hr.view")).toBe(true);

      // The session email was normalized before the database lookup
      expect(mocks.allowedUserFindUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { email: "person@example.com" } }),
      );

      // Only Active positions in the actor`s region are requested.
      expect(mocks.positionHistoryFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: "user-1",
            regionId: "region-riga",
            ended: false,
          }),
        }),
      );
    });

    it("denies ADMIN with the wrong position", async () => {
      superActor({ positions: ["EVENTS MANAGER"] });

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("denies REGULAR even with the correct position", async () => {
      superActor({ roles: ["REGULAR"] });

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("denise ADMIN with no active position", async () => {
      superActor({ positions: [] });

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("denies RESTRICT even when ADMIN is also PRESENT", async () => {
      superActor({ roles: ["ADMIN", "RESTRICT"] });

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("denies QIRVEX-only routine regional access", async () => {
      superActor({ roles: ["QIRVEX"] });

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it.each([
      [
        "ADMIN with POSITION",
        { roles: ["ADMIN"], positions: ["HR MANAGER"], regionId: "" },
      ],
      [
        "ADMIN with NO-POSITION",
        { roles: ["ADMIN"], positions: [], regionId: "" },
      ],
      [
        "QIRVEX with POSITION",
        { roles: ["QIRVEX"], positions: ["HR MANAGER"], regionId: "" },
      ],
      [
        "QIRVEX with NO-POSITION",
        { roles: ["QIRVEX"], positions: [], regionId: "" },
      ],
    ])("denies %s and with no regionID", async (_name, actor) => {
      superActor(actor);

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("returns NotFundError 404 for another target region records", async () => {
      superActor();

      await expect(
        requirePermission("hr.view", { targetRegionId: "region-jelgava" }),
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it.each([
      [
        "ADMIN with POSITION when region is PAUSED and",
        { roles: ["ADMIN"], positions: ["HR MANAGER"], regionStatus: "PAUSED" },
      ],
      [
        "ADMIN with POSITION when region is DEACTIVATED and",
        {
          roles: ["ADMIN"],
          positions: ["HR MANAGER"],
          regionStatus: "DEACTIVATED",
        },
      ],
      [
        "ADMIN with POSITION when region is PENDING and",
        {
          roles: ["ADMIN"],
          positions: ["HR MANAGER"],
          regionStatus: "PENDING",
        },
      ],
    ])("denies %s not ACTIVE", async (_name, actor) => {
      superActor(actor);
      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("returns 401 without a session", async () => {
      mocks.auth.mockResolvedValue(null);

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        UnauthenticatedError,
      );
    });

    it("returns 403 if no allowed user in allowed list", async () => {
      superActor({ emptyList: true });

      await expect(requirePermission("hr.view")).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("expires positions whose end date has passed", async () => {
      const now = new Date("2026-12-27T10:00:00.000Z");

      superActor({ roles: ["ADMIN"], positions: [] });

      await expect(
        requirePermission("hr.view", { now }),
      ).rejects.toBeInstanceOf(ForbiddenError);

      expect(mocks.positionHistoryUpdateMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
          regionId: "region-riga",
          ended: false,
          endedAt: {
            lte: now,
            not: null,
          },
        },
        data: {
          ended: true,
        },
      });

      expect(mocks.positionHistoryFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: "user-1",
            regionId: "region-riga",
            ended: false,
            startedAt: { lte: now },
            OR: [{ endedAt: null }, { endedAt: { gt: now } }],
          }),
        }),
      );
    });
  });

  describe("-> requireAnyPermission() Cases", () => {
    it("allows listed permissions by requireAnyPermission()", async () => {
      superActor({ positions: ["HR MANAGER"] });
      const actor = await requireAnyPermission(["hr.view", "events.manage"]);

      expect(actor.positions).toEqual(["HR MANAGER"]);
      expect(actor.permissions.has("events.manage")).toBe(false);
      expect(actor.permissions.has("events.view")).toBe(true);
    });

    it("denise when the actor has none of the listed permissions", async () => {
      superActor({ roles: ["ADMIN"], positions: ["EVENT MANAGER"] });

      await expect(
        requireAnyPermission(["hr.view", "access.grant"]),
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it("denies an empty permission list", async () => {
      superActor({ roles: ["ADMIN"], positions: ["PRESIDENT"] });

      await expect(requireAnyPermission([])).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });
  });

  describe("-> requireQirvex() Cases", () => {
    it.each([
      ["ADMIN", { roles: ["ADMIN"] }],
      ["REGULAR", { roles: ["REGULAR"] }],
      ["RESTRICT", { roles: ["RESTRICT"] }],
      ["RESTRICT + QIRVEX", { roles: ["RESTRICT", "QIRVEX"] }],
    ])("denies %s", async (_name, actor) => {
      superActor(actor);

      await expect(requireQirvex()).rejects.toBeInstanceOf(ForbiddenError);
    });

    it("allows QIRVEX", async () => {
      superActor({ roles: ["QIRVEX"] });

      const actor = await requireQirvex();

      expect(actor).toMatchObject({
        allowedUserId: "allowed-1",
        userId: "user-1",
        roles: ["QIRVEX"],
        email: "person@example.com",
      });
    });

    it("does not calls regional positions and permissions", async () => {
      superActor({ roles: ["QIRVEX"] });
      await requireQirvex();

      expect(mocks.transaction).not.toHaveBeenCalled();
      expect(mocks.positionHistoryFindMany).not.toHaveBeenCalled();
      expect(mocks.positionHistoryUpdateMany).not.toHaveBeenCalled();
    });
  });
});
