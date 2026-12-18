import type { Prisma } from "@/lib/generated/prisma/client";
import type { InquiryStatusValue } from "@/lib/validators/inquiry";

/** Shared by the Inquiries screen and the CSV download so both show the same rows. */
export function inquiryWhere(status?: InquiryStatusValue, q?: string | null): Prisma.InquiryWhereInput {
  const term = q?.trim();
  return {
    ...(status ? { status } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { email: { contains: term, mode: "insensitive" } },
            { message: { contains: term, mode: "insensitive" } },
            { eventType: { contains: term, mode: "insensitive" } },
          ],
        }
      : {}),
  };
}
