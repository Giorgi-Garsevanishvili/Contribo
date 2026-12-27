import {
  AssignmentStatus,
  FeedbackRequestStatus,
  GTypes,
  HrWarningStatus,
  RatingAction,
  RegionStatus,
  ReqStatus,
} from "@/generated/enums";
import z from "zod";

export const SoftDelete = z
  .object({
    name: z.string(),
    email: z.email(),
    image: z.null().default(null),
    deleted: z.boolean().default(true),
    deletedAt: z.date().default(() => new Date()),
    reqStatus: z.enum(ReqStatus).default(ReqStatus.PENDING),
  })
  .strict();

export const SoftDeleteInput = SoftDelete.partial({
  image: true,
  deleted: true,
  deletedAt: true,
  reqStatus: true,
});

export const UserUpdateInput = z
  .object({
    name: z.string().optional(),
    email: z.email().optional(),
    updatedById: z.string(),
  })
  .strict();

export const RegionDataInput = z
  .object({
    name: z.string().toUpperCase().nonempty(),
    logo: z.string().optional(),
    email: z.email().nullable().optional(),
    phone: z.string().optional(),
    description: z.string().optional(),
    address: z.string().optional(),
    website: z.string().optional(),
    status: z.enum(RegionStatus).optional(),
  })
  .strict();

export const RegionDataUpdate = RegionDataInput.partial({
  name: true,
});

export const RegionDataUpdateAdmin = RegionDataInput.omit({
  status: true,
}).partial();

// Allowed User Schema
export const AllowedUserCreate = z
  .object({
    email: z.email(),
    regionId: z.string().optional(),
    roleId: z.array(z.string()).optional(),
    type: z.enum(GTypes).default(GTypes.SYSTEM),
    creatorId: z.string(),
    updatedById: z.string().optional(),
  })
  .strict();

export const AllowedUserUpdate = AllowedUserCreate.omit({
  email: true,
  type: true,
  creatorId: true,
}).partial();

//Schemas for: Position, Member status, hr warning and event roles.
export const DefaultSystemValuesCreate = z
  .object({
    name: z.string().toUpperCase(),
    type: z.enum(GTypes).default(GTypes.SYSTEM),
  })
  .strict();

export const DefaultSystemValuesCreateAdmin = z
  .object({
    name: z.string().toUpperCase(),
    type: z.enum(GTypes).default(GTypes.REGION),
  })
  .strict();

export const DefaultSystemValuesUpdate = DefaultSystemValuesCreate.omit({
  type: true,
}).partial();
//-----------------------------------------------------------------

// Schemas for RatingHistory
//-----------------------------------------------------------------
export const RatingCreate = z
  .object({
    value: z.int(),
    oldValue: z.int(),
    newValue: z.int(),
    userId: z.string(),
    action: z.enum(RatingAction),
    reason: z.string().optional(),
    createdById: z.string(),
    regionId: z.string(),
  })
  .strict();

export const UpdateRating = z
  .object({
    reason: z.string(),
    updatedById: z.string(),
  })
  .strict();
//-----------------------------------------------------------------

// Schemas for Position History
//-----------------------------------------------------------------
export const PositionHistoryCreate = z
  .object({
    userId: z.string(),
    positionId: z.string(),
    startedAt: z.coerce.date().default(() => new Date()),
    endedAt: z.coerce.date().optional().nullable(),
    ended: z.boolean().optional(),
    createdById: z.string(),
    regionId: z.string(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.endedAt && data.endedAt < data.startedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }

    if (data.ended && !data.endedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date is required when position is marked as ended",
        code: "custom",
      });
    }
  });

export const UpdatePositionHistory = z
  .object({
    startedAt: z.coerce.date().optional(),
    endedAt: z.coerce.date().optional().nullable(),
    ended: z.boolean().optional(),
    updatedById: z.string(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.startedAt && data.endedAt && data.endedAt < data.startedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }

    if (data.ended === true && !data.endedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date is required when marking as ended",
        code: "custom",
      });
    }
  });
//------------------------------------------------------------
//
// Schemas for HR Warnings
//-----------------------------------------------------------------
export const HrWarningCreate = z
  .object({
    name: z.string(),
    typeId: z.string(),
    assigneeId: z.string(),
    comment: z.string().optional(),
    status: z.enum(HrWarningStatus).default("ACTIVE"),
    createdById: z.string(),
    regionId: z.string(),
  })
  .strict();

export const UpdateHrWarning = z
  .object({
    name: z.string().optional(),
    typeId: z.string().optional(),
    comment: z.string().optional(),
    status: z.enum(HrWarningStatus).optional(),
    updatedById: z.string(),
  })
  .strict();
//-----------------------------------------------------------------

//------------------------------------------------------------
//
// Schemas for Member Status Log
//-----------------------------------------------------------------
export const MemberStatusLogCreate = z
  .object({
    userId: z.string(),
    memberStatusId: z.string(),
    startedAt: z.coerce.date().default(() => new Date()),
    endedAt: z.coerce.date().optional().nullable(),
    ended: z.boolean().optional(),
    createdById: z.string(),
    regionId: z.string(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.endedAt && data.endedAt < data.startedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }

    if (data.ended && !data.endedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date is required when status log is marked as ended",
        code: "custom",
      });
    }
  });

export const UpdateMemberStatusLog = z
  .object({
    startedAt: z.coerce.date().optional(),
    endedAt: z.coerce.date().optional().nullable(),
    ended: z.boolean().optional(),
    updatedById: z.string(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.startedAt && data.endedAt && data.endedAt < data.startedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }

    if (data.ended === true && !data.endedAt) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date is required when marking as ended",
        code: "custom",
      });
    }
  });
//-----------------------------------------------------------------

//
// Schemas for Join Request
//-----------------------------------------------------------------

export const updateJoinRequest = z
  .object({
    updatedById: z.string(),
    status: z.enum(ReqStatus).default("REQUESTED"),
  })
  .strict();

//-----------------------------------------------------------------
//
// Schemas for Join Request For REGULAR access (For user endpoints)
//------------------------------------------------------
export const CreateJoinRequest = z
  .object({
    createdById: z.string(),
    regionId: z.string(),
  })
  .strict();

export const updateJoinRequestRegular = z
  .object({
    updatedById: z.string(),
    regionId: z.string(),
  })
  .strict();
//------------------------------------------------------

//-----------------------------------------------------------------
//
// Schemas for Events
//------------------------------------------------------
export const CreateEvent = z
  .object({
    name: z.string(),
    location: z.string(),
    startTime: z.coerce.date(),
    endTime: z.coerce.date(),
    description: z.string(),
    createdById: z.string(),
    regionId: z.string(),
    finalizedAt: z.string().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.startTime && data.endTime && data.endTime < data.startTime) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }
  });

export const updateEvent = z
  .object({
    name: z.string().optional(),
    location: z.string().optional(),
    startTime: z.coerce.date().optional(),
    endTime: z.coerce.date().optional(),
    description: z.string().optional(),
    updatedById: z.string(),
    finalizedAt: z.string().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.startTime && data.endTime && data.endTime < data.startTime) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }
  });
//------------------------------------------------------

//-----------------------------------------------------------------
//
// Schemas for Events Assignments
//------------------------------------------------------
export const CreateEventAssignment = z
  .object({
    eventId: z.string(),
    userId: z.string(),
    roleId: z.string(),
    comment: z.string().optional(),
    validFrom: z.coerce.date().optional(),
    validTo: z.coerce.date().optional(),
    ratingScore: z.int(),
    ratedAt: z.coerce.date().optional(),
    status: z.enum(AssignmentStatus).default("ACTIVE"),
    createdById: z.string(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.validFrom && data.validTo && data.validTo < data.validFrom) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }
  });

export const updateEventAssignment = z
  .object({
    roleId: z.string().optional(),
    comment: z.string().optional(),
    validFrom: z.coerce.date().optional(),
    validTo: z.coerce.date().optional(),
    updatedById: z.string(),
    status: z.enum(AssignmentStatus).optional(),
    ratingScore: z.int().optional(),
    ratedAt: z.coerce.date().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.validFrom && data.validTo && data.validTo < data.validFrom) {
      ctx.addIssue({
        path: ["endedAt"],
        message: "End date cannot be earlier than start date",
        code: "custom",
      });
    }
  });
//------------------------------------------------------

//
// Schemas for EventFeedback
//------------------------------------------------------
export const CreateEventFeedback = z
  .object({
    eventId: z.string(),
    userId: z.string(),
  })
  .strict();

export const updateEventFeedbackAdmin = z
  .object({
    updatedById: z.string(),
    requestStatus: z.enum(FeedbackRequestStatus).optional(),
    responded: z.boolean().optional(),
  })
  .strict();

export const updateEventFeedbackUser = z
  .object({
    feedback: z.string(),
    rating: z.int(),
    updatedById: z.string(),
    respondedAt: z.coerce.date(),
    requestStatus: z.enum(FeedbackRequestStatus).default("SUBMITTED"),
    responded: z.boolean().default(true),
  })
  .strict();
//------------------------------------------------------

//
// Schemas for EventFeedback
//------------------------------------------------------

export const CreateAssignmentCancelReq = z.object({
  assignmentId: z.string(),
  requestedById: z.string(),
  reason: z.string(),
  status: z.enum(ReqStatus).default("PENDING"),
});

export const UpdateAssignmentCancelReq = z.object({
  assignmentId: z.string(),
  status: z.enum(ReqStatus),
  reviewedById: z.string(),
  reviewedAt: z.coerce.date(),
});

//------------------------------------------------------

//
// Schemas for AvailabilitySlots
//------------------------------------------------------

export const CreateAvailabilitySlot = z
  .object({
    ratingScore: z.int(),
    eventId: z.string(),
    roleId: z.string(),
    totalSlots: z.int(),
    published: z.boolean().default(false),
    validFrom: z.coerce.date(),
    validTo: z.coerce.date(),
    createdById: z.string(),
  })
  .strict();

export const UpdateAvailabilitySlot = z
  .object({
    roleId: z.string().optional(),
    totalSlots: z.int().optional(),
    published: z.boolean().optional(),
    ratingScore: z.int().optional(),
    validFrom: z.coerce.date().optional(),
    validTo: z.coerce.date().optional(),
    updatedById: z.string(),
  })
  .strict();
//------------------------------------------------------

//
// Schemas for AvailabilityEntry
//------------------------------------------------------

export const CreateAvailabilityEntry = z
  .object({
    ratingScore: z.int(),
    slotId: z.string(),
    userId: z.string(),
    status: z.enum(AssignmentStatus).default("ACTIVE"),
    comment: z.string().optional(),
  })
  .strict();

export const DeleteAvailabilitySlotVolunteer = z
  .object({
    slotId: z.string(),
    userId: z.string(),
  })
  .strict();

export const UpdateAvailabilityEntryAdmin = z
  .object({
    status: z.enum(AssignmentStatus).optional(),
    ratingScore: z.int().optional(),
    ratedAt: z.coerce.date().optional(),
    updatedById: z.string(),
  })
  .strict();
//------------------------------------------------------

//
// Schemas for EntryCancelRequest
//------------------------------------------------------

export const CreateEntryCancelRequest = z
  .object({
    entryId: z.string(),
    requestedById: z.string(),
    reason: z.string().optional(),
    status: z.enum(ReqStatus).default("PENDING"),
  })
  .strict();

export const UpdateEntryCancelRequestAdmin = z
  .object({
    status: z.enum(ReqStatus),
    reviewedById: z.string(),
    reviewedAt: z.coerce.date(),
  })
  .strict();
//------------------------------------------------------

export type UserUpdateInput = z.infer<typeof UserUpdateInput>;
export type SoftDeleteType = z.infer<typeof SoftDelete>;
export type SoftDeleteInputType = z.infer<typeof SoftDeleteInput>;
export type RegionUpdateDataType = z.infer<typeof RegionDataUpdate>;
