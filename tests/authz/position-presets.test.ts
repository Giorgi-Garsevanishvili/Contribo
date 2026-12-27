import { PERMISSIONS } from "@/lib/authz/permissions";
import {
  getPermissionsForPositions,
  POSITION_PERMISSION_PRESETS,
} from "@/lib/authz/position-presets";
import { describe, expect, it } from "vitest";

describe("position permission presets", () => {
  const RolePermissions = POSITION_PERMISSION_PRESETS;
  const permissionType = Object.fromEntries(PERMISSIONS.map((p) => [p, p])) as {
    [V in (typeof PERMISSIONS)[number]]: V;
  };

  it("does not give President routine HR access", () => {
    expect(RolePermissions.PRESIDENT).not.toContain(permissionType["hr.view"]);
    expect(RolePermissions.PRESIDENT).not.toContain(
      permissionType["hr.manage"],
    );
    expect(RolePermissions.PRESIDENT).not.toContain(
      permissionType["ratings.adjust"],
    );
    expect(RolePermissions.PRESIDENT).not.toContain(
      permissionType["system.console"],
    );
  });

  it("gives HR manager HR permissions", () => {
    expect(RolePermissions["HR MANAGER"]).toContain(
      permissionType["hr.export"],
    );
    expect(RolePermissions["HR MANAGER"]).toContain(
      permissionType["hr.manage"],
    );
    expect(RolePermissions["HR MANAGER"]).toContain(permissionType["hr.view"]);
  });

  it("does not gives Event Manager HR or access-grant permissions", () => {
    expect(RolePermissions["EVENTS MANAGER"]).not.toContain(
      permissionType["hr.export"],
    );
    expect(RolePermissions["EVENTS MANAGER"]).not.toContain(
      permissionType["hr.view"],
    );
    expect(RolePermissions["EVENTS MANAGER"]).not.toContain(
      permissionType["hr.manage"],
    );
    expect(RolePermissions["EVENTS MANAGER"]).not.toContain(
      permissionType["positions.assign"],
    );
  });

  it("fails closed for an unknown positions", () => {
    expect(getPermissionsForPositions(["SOME LOCAL TITLE"])).toEqual([]);
  });

  it("combines permissions from multiple active positions", () => {
    const permissions = getPermissionsForPositions([
      "EVENTS MANAGER",
      "HR MANAGER",
    ]);

    const eventsPermissions = getPermissionsForPositions(["EVENTS MANAGER"]);
    const hrPermissions = getPermissionsForPositions(["HR MANAGER"]);

    for (const permission of eventsPermissions) {
      expect(permissions).toContain(permission);
    }

    for (const permission of hrPermissions) {
      expect(permissions).toContain(permission);
    }
  });
});
