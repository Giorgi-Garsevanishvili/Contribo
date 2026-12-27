import "server-only";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { ForbiddenError, NotFoundError, UnauthenticatedError } from "./errors";
import type { Permission } from "./permissions";
import { getPermissionsForPositions } from "./position-presets";

export interface ActorContext {
  allowedUserId: string;
  userId: string;
  email: string;
  roles: string[];
  regionId: string;
  positions: string[];
  permissions: ReadonlySet<Permission>;
}

export interface SystemActorContext {
  allowedUserId: string;
  userId: string;
  email: string;
  roles: string[];
}

export type RequiredRole = "REGULAR" | "ADMIN" | "QIRVEX";

interface LoadActorOptions {
  requiredRole?: RequiredRole;
  targetRegionId?: string;
  now?: Date;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function loadAllowedUser() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    throw new UnauthenticatedError();
  }

  const allowedUser = await prisma.allowedUser.findUnique({
    where: { email: normalizeEmail(email) },
    select: {
      id: true,
      email: true,
      userId: true,
      regionId: true,
      region: {
        select: {
          id: true,
          status: true,
        },
      },
      roles: {
        select: {
          role: {
            select: { name: true },
          },
        },
      },
      user: {
        select: {
          id: true,
          deleted: true,
          deletedAt: true,
        },
      },
    },
  });

  if (!allowedUser?.userId || !allowedUser.user) {
    throw new ForbiddenError("Account is not linked to a Contribo user");
  }

  if (allowedUser.user.deleted || allowedUser.user.deletedAt) {
    throw new ForbiddenError("Account is deleted");
  }

  const roles = allowedUser.roles.map(({ role }) => role.name);

  if (roles.includes("RESTRICT")) {
    throw new ForbiddenError("Account is restricted");
  }

  return {
    allowedUser,
    systemActor: {
      allowedUserId: allowedUser.id,
      userId: allowedUser.userId,
      email: allowedUser.email,
      roles,
    } satisfies SystemActorContext,
  };
}

export async function getActorContext(
  options: LoadActorOptions = {},
): Promise<ActorContext> {
  const { allowedUser, systemActor } = await loadAllowedUser();
  const now = options.now ?? new Date();

  if (!allowedUser.regionId || !allowedUser.region) {
    throw new ForbiddenError("Account has no current region");
  }

  if (
    options.targetRegionId &&
    options.targetRegionId !== allowedUser.regionId
  ) {
    // Do not confirm that another region or its records are accessible.
    throw new NotFoundError("Region not found");
  }

  if (allowedUser.region.status !== "ACTIVE") {
    throw new ForbiddenError("Region is not active");
  }
  const activePositionsData = await prisma.$transaction(async (tx) => {
    await tx.positionHistory.updateMany({
      where: {
        userId: systemActor.userId,
        regionId: allowedUser.regionId,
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

    const activePositions = await tx.positionHistory.findMany({
      where: {
        userId: systemActor.userId,
        regionId: allowedUser.regionId,
        ended: false,
        startedAt: { lte: now },
        OR: [{ endedAt: null }, { endedAt: { gt: now } }],
        positionId: { not: null },
      },
      select: {
        position: {
          select: { name: true },
        },
      },
    });

    return activePositions.flatMap(({ position }) =>
      position ? [position.name] : [],
    );
  });

  const positions = activePositionsData;

  return {
    ...systemActor,
    regionId: allowedUser.regionId,
    positions,
    permissions: new Set(getPermissionsForPositions(positions)),
  };
}

export function hasRole(actor: ActorContext, role: RequiredRole): boolean {
  return actor.roles.includes(role);
}

export function hasPermission(
  actor: ActorContext,
  permission: Permission,
  requiredRole: RequiredRole = "ADMIN",
): boolean {
  return hasRole(actor, requiredRole) && actor.permissions.has(permission);
}

function requireActorRole(actor: ActorContext, role: RequiredRole): void {
  if (!hasRole(actor, role)) {
    throw new ForbiddenError(`Missing role: ${role}`);
  }
}

export async function requirePermission(
  permission: Permission,
  options: LoadActorOptions = {},
): Promise<ActorContext> {
  const actor = await getActorContext(options);
  const requiredRole = options.requiredRole ?? "ADMIN";

  requireActorRole(actor, requiredRole);

  if (!actor.permissions.has(permission)) {
    throw new ForbiddenError(`Missing permission: ${permission}`);
  }

  return actor;
}

/**
 * Allows access when the actor has at least one of the listed permissions.
 * Prefer requirePermission() when one exact permission describes the action.
 */
export async function requireAnyPermission(
  permissions: readonly Permission[],
  options: LoadActorOptions = {},
): Promise<ActorContext> {
  if (permissions.length === 0) {
    throw new ForbiddenError("No permission was specified");
  }

  const actor = await getActorContext(options);
  const requiredRole = options.requiredRole ?? "ADMIN";

  requireActorRole(actor, requiredRole);

  if (
    !permissions.some((permission) =>
      hasPermission(actor, permission, requiredRole),
    )
  ) {
    throw new ForbiddenError(
      `Missing one of permissions: ${permissions.join(", ")}`,
    );
  }

  return actor;
}

export async function requireQirvex(): Promise<SystemActorContext> {
  const { systemActor } = await loadAllowedUser();

  if (!systemActor.roles.includes("QIRVEX")) {
    throw new ForbiddenError("QIRVEX access is required");
  }

  return systemActor;
}
