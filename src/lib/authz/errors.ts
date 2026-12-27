export type AuthorizationErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND";

export class AuthorizationError extends Error {
  readonly status: number;
  readonly code: AuthorizationErrorCode;

  constructor(message: string, status: number, code: AuthorizationErrorCode) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.code = code;

    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class UnauthenticatedError extends AuthorizationError {
  constructor(message = "Unauthenticated") {
    super(message, 401, "UNAUTHENTICATED");
  }
}

export class ForbiddenError extends AuthorizationError {
  constructor(message = "Forbidden") {
    super(message, 403, "FORBIDDEN");
  }
}

export class NotFoundError extends AuthorizationError {
  constructor(message = "Not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export function isAuthorizationError(
  error: unknown,
): error is AuthorizationError {
  return error instanceof AuthorizationError;
}

export function authorizationErrorResponse(
  error: AuthorizationError,
): Response {
  return Response.json(
    {
      error: error.message,
      code: error.code,
    },
    { status: error.status },
  );
}
