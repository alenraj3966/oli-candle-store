import "server-only";
import type { ApiError } from "@/lib/types";

export function jsonError(status: number, error: string, code?: string, details?: unknown) {
  const body: ApiError = { error };
  if (code) body.code = code;
  if (details !== undefined) body.details = details;
  return Response.json(body, { status });
}

export function serverError(err: unknown, context: string) {
  console.error(`[api] ${context}:`, err);
  return jsonError(500, "Something went wrong. Please try again.", "INTERNAL_ERROR");
}
