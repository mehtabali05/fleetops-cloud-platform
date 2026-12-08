import type { AxiosError } from "axios";

// Generic HTTP status phrases that come from the server but mean nothing to the user
const GENERIC_SERVER_MESSAGES = [
  "internal server error",
  "bad gateway",
  "service unavailable",
  "gateway timeout",
  "bad request",
];

/**
 * Extracts a user-friendly error message from an Axios error.
 * If the server message is a generic phrase (e.g. "Internal Server Error"),
 * returns the provided fallback instead.
 */
export function getApiError(
  error: AxiosError<{ message?: string }> | unknown,
  fallback: string,
): string {
  const raw = (error as AxiosError<{ message?: string }>)?.response?.data?.message;
  if (!raw) return fallback;
  const lower = raw.toLowerCase();
  if (GENERIC_SERVER_MESSAGES.some((g) => lower.includes(g))) return fallback;
  return raw;
}
