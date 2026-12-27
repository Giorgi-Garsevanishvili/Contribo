/**
 * Contribo permission catalogue.
 *
 * Permissions are code-defined on purpose. A section administrator must not
 * be able to invent a new permission or grant a system permission through
 * the UI/API. Adding a permission is therefore a reviewed code change.
 *
 * This file contains no database or session logic, so it can also be used
 * by client components to decide which controls to render. Client-side
 * visibility is only UX; every server route/action must still call
 * requirePermission().
 */

export const PERMISSIONS = [
  // Region and membership administration
  "region.view",
  "region.manage",
  "members.view",
  "members.manage",
  "joinRequests.review",

  // Access administration. Granting access is deliberately separate from
  // ordinary member management.
  "access.view",
  "access.grant",
  "positions.assign",

  // Events and participation
  "events.view",
  "events.manage",
  "events.finalize",
  "events.cancellations.review",

  // Feedback. Identifiable feedback is more sensitive than aggregates.
  "feedback.viewAggregate",
  "feedback.viewIdentifiable",
  "feedback.requests.manage",

  // Ratings
  "ratings.view",
  "ratings.adjust",

  // HR. These permissions are default-deny and are not part of the
  // President or Events Manager presets.
  "hr.view",
  "hr.manage",
  "hr.export",

  // Governance and privacy operations
  "audit.view",
  "privacy.requests.manage",

  // System-only capabilities. These are never granted by a regional
  // position preset or by a regional PermissionGrant.
  "identity.email.manage",
  "system.console",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export interface PermissionDefinition {
  label: string;
  description: string;
  grantableByRegion: boolean;
  sensitive: boolean;
}

export const PERMISSION_DEFINITIONS = {
  "region.view": {
    label: "View region",
    description: "View the section profile and basic regional information.",
    grantableByRegion: true,
    sensitive: false,
  },
  "region.manage": {
    label: "Manage region",
    description: "Edit section profile, public details, and regional settings.",
    grantableByRegion: true,
    sensitive: false,
  },
  "members.view": {
    label: "View members",
    description: "View members of the section and their basic membership data.",
    grantableByRegion: true,
    sensitive: false,
  },
  "members.manage": {
    label: "Manage members",
    description:
      "Add, suspend, reactivate, or remove ordinary section memberships.",
    grantableByRegion: true,
    sensitive: true,
  },
  "joinRequests.review": {
    label: "Review join requests",
    description: "Approve or reject requests to join the section.",
    grantableByRegion: true,
    sensitive: false,
  },
  "access.view": {
    label: "View access",
    description: "View positions, permission grants, and access assignments.",
    grantableByRegion: true,
    sensitive: true,
  },
  "access.grant": {
    label: "Grant access",
    description:
      "Grant or revoke exceptional regional permissions. This never includes QIRVEX, identity administration, or console access.",
    grantableByRegion: false,
    sensitive: true,
  },
  "positions.assign": {
    label: "Assign positions",
    description:
      "Start or end a person's position in the section. Ending a position removes its preset permissions.",
    grantableByRegion: false,
    sensitive: true,
  },
  "events.view": {
    label: "View events",
    description: "View section events, slots, and assignments.",
    grantableByRegion: true,
    sensitive: false,
  },
  "events.manage": {
    label: "Manage events",
    description: "Create and edit events, availability slots, and assignments.",
    grantableByRegion: true,
    sensitive: false,
  },
  "events.finalize": {
    label: "Finalize events",
    description:
      "Finalize an event, apply rating changes, and create feedback requests.",
    grantableByRegion: true,
    sensitive: true,
  },
  "events.cancellations.review": {
    label: "Review cancellations",
    description: "Approve or reject assignment and availability cancellations.",
    grantableByRegion: true,
    sensitive: false,
  },
  "feedback.viewAggregate": {
    label: "View feedback aggregates",
    description:
      "View event feedback summaries without identifying individual respondents.",
    grantableByRegion: true,
    sensitive: false,
  },
  "feedback.viewIdentifiable": {
    label: "View identifiable feedback",
    description:
      "View feedback together with the respondent's identity where the product explicitly allows it.",
    grantableByRegion: true,
    sensitive: true,
  },
  "feedback.requests.manage": {
    label: "Manage feedback requests",
    description: "Create, resend, expire, or cancel feedback requests.",
    grantableByRegion: true,
    sensitive: false,
  },
  "ratings.view": {
    label: "View ratings",
    description: "View section rating totals and rating history.",
    grantableByRegion: true,
    sensitive: true,
  },
  "ratings.adjust": {
    label: "Adjust ratings",
    description:
      "Create a reasoned manual rating adjustment or reversal for a section member.",
    grantableByRegion: true,
    sensitive: true,
  },
  "hr.view": {
    label: "View HR cases",
    description: "View HR cases and warnings belonging to the section.",
    grantableByRegion: true,
    sensitive: true,
  },
  "hr.manage": {
    label: "Manage HR cases",
    description:
      "Create and progress HR cases through the approved HR workflow.",
    grantableByRegion: true,
    sensitive: true,
  },
  "hr.export": {
    label: "Export HR data",
    description:
      "Export HR records. This should require a reason and, for bulk export, a second approver.",
    grantableByRegion: false,
    sensitive: true,
  },
  "audit.view": {
    label: "View audit log",
    description:
      "View the section audit log without sensitive free-text content.",
    grantableByRegion: true,
    sensitive: true,
  },
  "privacy.requests.manage": {
    label: "Manage privacy requests",
    description:
      "Handle section access, correction, export, and erasure requests through the approved workflow.",
    grantableByRegion: true,
    sensitive: true,
  },
  "identity.email.manage": {
    label: "Manage identity email",
    description:
      "Change another person's sign-in email or provider linking. System-only because email controls account identity.",
    grantableByRegion: false,
    sensitive: true,
  },
  "system.console": {
    label: "Use system console",
    description:
      "Use QIRVEX platform administration. System-only and never region-grantable.",
    grantableByRegion: false,
    sensitive: true,
  },
} as const satisfies Record<Permission, PermissionDefinition>;

const PERMISSION_SET: ReadonlySet<string> = new Set(PERMISSIONS);

export function isPermission(value: unknown): value is Permission {
  return typeof value === "string" && PERMISSION_SET.has(value);
}

export function isRegionGrantablePermission(permission: Permission): boolean {
  return PERMISSION_DEFINITIONS[permission].grantableByRegion;
}

export function isSensitivePermission(permission: Permission): boolean {
  return PERMISSION_DEFINITIONS[permission].sensitive;
}
