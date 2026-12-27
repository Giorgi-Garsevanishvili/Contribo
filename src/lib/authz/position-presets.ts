import type { Permission } from "./permissions";

/**
 * Position names currently seeded by Contribo.
 *
 * A position is not a global role. Authority exists only while the person
 * holds an active PositionHistory record in their current region.
 * Ending the position therefore removes the preset permissions.
 *
 * Important governance choices encoded here:
 * - President can grant regional access and assign positions.
 * - President does not receive routine HR access.
 * - HR Manager is the only ordinary preset with hr.view/hr.manage.
 * - Events Manager receives event/finalization/feedback tools, not HR,
 *   manual rating adjustment, or access-grant authority.
 * - No position preset contains identity.email.manage or system.console.
 * - ADMIN remains only a broad tier/route gate during migration; ADMIN by
 *   itself must not silently add permissions.
 */

export const POSITION_NAMES = [
  "PRESIDENT",
  "VICE PRESIDENT",
  "COMMUNICATIONS MANAGER",
  "EVENTS MANAGER",
  "PARTNERSHIP MANAGER",
  "IT MANAGER",
  "WEB ADMINISTRATOR",
  "EXTERNAL CONTRIBUTOR",
  "VP FOR DEVELOPMENT",
  "VP FOR GOVERNANCE",
  "MAIN AUDITOR",
  "FINANCIAL AUDITOR",
  "HR MANAGER",
  "TREASURER",
  "PROCEDURAL AUDITOR",
  "FINANCIAL MANAGER",
] as const;

export type PositionName = (typeof POSITION_NAMES)[number];

const BASIC_MEMBER_PERMISSIONS = [
  "region.view",
  "events.view",
] as const satisfies readonly Permission[];

const BOARD_VIEW_PERMISSIONS = [
  ...BASIC_MEMBER_PERMISSIONS,
  "members.view",
] as const satisfies readonly Permission[];

export const POSITION_PERMISSION_PRESETS = {
  PRESIDENT: [
    ...BOARD_VIEW_PERMISSIONS,
    "region.manage",
    "members.manage",
    "joinRequests.review",
    "access.view",
    "access.grant",
    "positions.assign",
    "events.manage",
    "events.finalize",
    "events.cancellations.review",
    "feedback.viewAggregate",
    "feedback.requests.manage",
    "ratings.view",
    "audit.view",
    "privacy.requests.manage",
  ],

  "VICE PRESIDENT": [
    ...BOARD_VIEW_PERMISSIONS,
    "members.manage",
    "joinRequests.review",
    "access.view",
    "events.manage",
    "events.finalize",
    "events.cancellations.review",
    "feedback.viewAggregate",
    "feedback.requests.manage",
    "ratings.view",
    "audit.view",
  ],

  "COMMUNICATIONS MANAGER": [
    ...BOARD_VIEW_PERMISSIONS,
    "region.manage",
    "feedback.viewAggregate",
  ],

  "EVENTS MANAGER": [
    ...BOARD_VIEW_PERMISSIONS,
    "events.manage",
    "events.finalize",
    "events.cancellations.review",
    "feedback.viewAggregate",
    "feedback.viewIdentifiable",
    "feedback.requests.manage",
    "ratings.view",
  ],

  "PARTNERSHIP MANAGER": [
    ...BOARD_VIEW_PERMISSIONS,
    "region.manage",
    "feedback.viewAggregate",
  ],

  "IT MANAGER": [
    ...BOARD_VIEW_PERMISSIONS,
    "region.manage",
    "access.view",
    "audit.view",
  ],

  "WEB ADMINISTRATOR": [...BOARD_VIEW_PERMISSIONS, "region.manage"],

  "EXTERNAL CONTRIBUTOR": [...BASIC_MEMBER_PERMISSIONS],

  "VP FOR DEVELOPMENT": [
    ...BOARD_VIEW_PERMISSIONS,
    "joinRequests.review",
    "events.manage",
    "events.cancellations.review",
    "feedback.viewAggregate",
    "ratings.view",
  ],

  "VP FOR GOVERNANCE": [
    ...BOARD_VIEW_PERMISSIONS,
    "access.view",
    "feedback.viewAggregate",
    "ratings.view",
    "audit.view",
    "privacy.requests.manage",
  ],

  "MAIN AUDITOR": [
    ...BOARD_VIEW_PERMISSIONS,
    "access.view",
    "feedback.viewAggregate",
    "ratings.view",
    "audit.view",
  ],

  "FINANCIAL AUDITOR": [...BOARD_VIEW_PERMISSIONS, "audit.view"],

  "HR MANAGER": [
    ...BOARD_VIEW_PERMISSIONS,
    "joinRequests.review",
    "events.cancellations.review",
    "feedback.viewAggregate",
    "ratings.view",
    "ratings.adjust",
    "hr.view",
    "hr.manage",
    "hr.export",
    "privacy.requests.manage",
  ],

  TREASURER: [...BOARD_VIEW_PERMISSIONS],

  "PROCEDURAL AUDITOR": [
    ...BOARD_VIEW_PERMISSIONS,
    "access.view",
    "audit.view",
  ],

  "FINANCIAL MANAGER": [...BOARD_VIEW_PERMISSIONS],
} as const satisfies Record<PositionName, readonly Permission[]>;

const POSITION_NAME_SET: ReadonlySet<string> = new Set(POSITION_NAMES);

export function isPositionName(value: unknown): value is PositionName {
  return typeof value === "string" && POSITION_NAME_SET.has(value);
}

/**
 * Returns preset permissions for active position names.
 *
 * Unknown/local position names fail closed and contribute no permissions.
 * If sections later need local positions, map them to a reviewed preset or
 * add a new code-defined PositionName; do not accept arbitrary permission
 * lists from the client.
 */
export function getPermissionsForPositions(
  positionNames: Iterable<string>,
): Permission[] {
  const permissions = new Set<Permission>();

  for (const positionName of positionNames) {
    if (!isPositionName(positionName)) {
      continue;
    }

    for (const permission of POSITION_PERMISSION_PRESETS[positionName]) {
      permissions.add(permission);
    }
  }

  return [...permissions];
}
