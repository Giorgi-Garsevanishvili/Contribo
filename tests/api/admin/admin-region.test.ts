import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { PATCH, GET } from "@/app/api/admin/regions/route";
import { ForbiddenError } from "@/lib/authz/errors";

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  regionFindUnique: vi.fn(),
  regionUpdate: vi.fn(),
}));

vi.mock("@/lib/authz/require-permission", () => ({
  requirePermission: mocks.requirePermission,
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    region: {
      findUnique: mocks.regionFindUnique,
      update: mocks.regionUpdate,
    },
  },
}));

function patchRequest(body: unknown) {
  return new NextRequest("http://localhost/api/admin/regions", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function getRequest() {
  return new NextRequest("http://localhost/api/admin/regions", {
    method: "GET",
    headers: { "content-type": "application/json" },
  });
}

describe("PATCH /api/admin/regions", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.requirePermission.mockResolvedValue({
      userId: "user-1",
      regionId: "region-riga",
      roles: ["ADMIN"],
      position: ["PRESIDENT"],
      permissions: new Set(["region.view", "region.manage"]),
    });

    mocks.regionFindUnique.mockResolvedValue({
      id: "region-riga",
      name: "ESN Riga",
      email: "riga@example.org",
    });

    mocks.regionUpdate.mockResolvedValue({
      id: "region-riga",
      name: "ESN Riga Updated",
      email: null,
    });
  });

  it("updates only the actor region and can clear email to null", async () => {
    const response = await PATCH(
      patchRequest({
        name: "ESN Riga Updated",
        email: null,
      }),
    );

    expect(response.status).toBe(200);
    expect(mocks.requirePermission).toHaveBeenCalledWith("region.manage");
    expect(mocks.regionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "region-riga" },
        data: expect.objectContaining({
          name: "ESN RIGA UPDATED",
          email: null,
        }),
      }),
    );
  });

  it("returns 403 and does not update when permission is denied", async () => {
    mocks.requirePermission.mockRejectedValue(new ForbiddenError());

    const response = await PATCH(patchRequest({ name: "Nope" }));

    expect(response.status).toBe(403);
    expect(mocks.regionUpdate).not.toHaveBeenCalled();
  });

  it("returns 400 and does not update for invalid input", async () => {
    const response = await PATCH(
      patchRequest({ name: "", email: "not-an-email" }),
    );

    expect(response.status).toBe(400);
    expect(mocks.regionUpdate).not.toHaveBeenCalled();
  });
});

describe("GET /api/admin/regions", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.requirePermission.mockResolvedValue({
      userId: "user-1",
      regionId: "region-riga",
      roles: ["ADMIN"],
      position: ["PRESIDENT"],
      permissions: new Set(["region.view", "region.manage"]),
    });

    mocks.regionFindUnique.mockResolvedValue({
      status: "ACTIVE",
      name: "RIGA",
      email: "example@example.com",
      phone: "+123456789",
      address: "Address",
      logo: "Logo link",
      website: "https://example.com",
      description: "Regional description",
      createdAt: vi.setSystemTime(new Date("2026-12-26T12:00:00.000z")),
      updatedAt: vi.setSystemTime(new Date("2026-12-26T12:00:00.000z")),
    });
  });

  it("returns REGION data successfully", async () => {
    const response = await GET(getRequest());

    expect(response.status).toBe(200);
  });

  it("return 403 and does not gets data", async () => {
    mocks.requirePermission.mockRejectedValue(new ForbiddenError());

    const response = await GET(getRequest());

    expect(response.status).toBe(403);
    expect(mocks.regionFindUnique).not.toHaveBeenCalled();
  });

  it("return 404 if data not found or empty", async () => {
    mocks.regionFindUnique.mockResolvedValue(null);

    const response = await GET(getRequest());
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.data).toEqual(null);
  });
});
