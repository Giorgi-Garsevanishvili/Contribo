import axios from "axios";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractMessages(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(extractMessages);
  }

  if (isRecord(value) && typeof value.message === "string") {
    return [value.message];
  }

  return [];
}

export function getClientErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data;

    if (isRecord(data) && data.message !== undefined) {
      const messages = extractMessages(data.message);

      if (messages.length > 0) {
        return messages.join("; ");
      }
    }

    return error.message || "An error occurred";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}
