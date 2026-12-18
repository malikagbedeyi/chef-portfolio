import "server-only";
import { z } from "zod";
import { AuthError, requireAdmin, requireOwner, type AdminContext } from "@/lib/auth";
import { logAudit, type AuditInput } from "@/lib/audit";
import { invalidate } from "@/lib/revalidate";

import type { ActionResult } from "@/lib/action-result";
export type { ActionResult };

/** Throw this inside a handler for a problem the owner can fix (shown as-is). */
export class UserError extends Error {
  fieldErrors?: Record<string, string>;
  constructor(message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = "UserError";
    this.fieldErrors = fieldErrors;
  }
}

export type HandlerOutput<T> = {
  /** Toast text, plain words: "Dish saved." */
  message: string;
  /** Written to the "Recent changes" list */
  audit?: Omit<AuditInput, "userId">;
  /** Cache tags to expire so the public site updates at once */
  tags?: string[];
  data?: T;
};

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

type Options = { ownerOnly?: boolean };

/**
 * The one way to write a dashboard server action:
 *   requireAdmin() → zod → handler (Prisma) → AuditLog → expire cache tags → { ok, message, fieldErrors? }
 */
export function adminAction<S extends z.ZodType, T = undefined>(
  schema: S,
  handler: (input: z.output<S>, admin: AdminContext) => Promise<HandlerOutput<T>>,
  options: Options = {},
) {
  return async (raw: z.input<S>): Promise<ActionResult<T>> => {
    try {
      const admin = options.ownerOnly ? await requireOwner() : await requireAdmin();
      const parsed = schema.safeParse(raw);
      if (!parsed.success) {
        return { ok: false, message: "Please check the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
      }
      const out = await handler(parsed.data, admin);
      if (out.audit) await logAudit({ ...out.audit, userId: admin.id });
      if (out.tags?.length) invalidate(...out.tags);
      return { ok: true, message: out.message, data: out.data };
    } catch (err) {
      return toFailure(err);
    }
  };
}

function toFailure(err: unknown): ActionResult<never> {
  if (err instanceof AuthError) return { ok: false, message: err.message };
  if (err instanceof UserError) return { ok: false, message: err.message, fieldErrors: err.fieldErrors };
  const code = (err as { code?: string } | null)?.code;
  if (code === "P2002") return { ok: false, message: "That name or web address is already used. Please choose a different one." };
  if (code === "P2025") return { ok: false, message: "That item no longer exists. Please refresh the page." };
  if (code === "P2003") return { ok: false, message: "This item is still being used somewhere, so it can't be removed yet." };
  // Next.js uses thrown errors for redirects/not-found; let those through untouched.
  const digest = (err as { digest?: string } | null)?.digest;
  if (typeof digest === "string" && digest.startsWith("NEXT_")) throw err;
  console.error("[admin action]", err);
  return { ok: false, message: "Something went wrong and your change was not saved. Please try again." };
}
