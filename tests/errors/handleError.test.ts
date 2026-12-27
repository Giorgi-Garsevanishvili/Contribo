import {
  ForbiddenError,
  NotFoundError,
  UnauthenticatedError,
} from "@/lib/authz/errors";
import { handleError } from "@/lib/errors/handleErrors";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

describe("handleError", () => {
  it("preserves authorization error statuses", () => {
    expect(handleError(new UnauthenticatedError())).toEqual({
      status: 401,
      message: "Unauthenticated",
    });
    expect(handleError(new ForbiddenError())).toEqual({
      status: 403,
      message: "Forbidden",
    });
    expect(handleError(new NotFoundError())).toEqual({
      status: 404,
      message: "Not found",
    });
  });

  it("still preserves legacy requireRole statuses", () => {
    const error = Object.assign(new Error("Forbidden"), { status: 403 });
    const error2 = Object.assign(new Error("Unauthenticated"), { status: 401 });
    expect(handleError(error)).toEqual({ status: 403, message: "Forbidden" });
    expect(handleError(error2)).toEqual({
      status: 401,
      message: "Unauthenticated",
    });
  });
  it("returns 500 for an unknown error", () => {
    const result = handleError(new Error("Database exploded"));
    expect(result.status).toBe(500);
  });
  it("returns Zod error status as 400", () => {
    const error = new ZodError([
      { code: "custom", message: "Invalid input", path: ["email"] },
    ]);
    const response = handleError(error);
    expect(response.status).toBe(400);
  });
});
