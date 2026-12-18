import { z } from "zod";

export const INQUIRY_STATUSES = ["NEW", "READ", "REPLIED", "BOOKED", "ARCHIVED"] as const;
export type InquiryStatusValue = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_STATUS_LABEL: Record<InquiryStatusValue, string> = {
  NEW: "New",
  READ: "Read",
  REPLIED: "Replied",
  BOOKED: "Booked",
  ARCHIVED: "Archived",
};

export const INQUIRY_STATUS_HELP: Record<InquiryStatusValue, string> = {
  NEW: "You haven't looked at it yet",
  READ: "You've seen it",
  REPLIED: "You've written back",
  BOOKED: "They are booked in",
  ARCHIVED: "Put away, no action needed",
};

export const INQUIRY_STATUS_TONE: Record<InquiryStatusValue, "primary" | "blue" | "amber" | "green" | "neutral"> = {
  NEW: "amber",
  READ: "blue",
  REPLIED: "primary",
  BOOKED: "green",
  ARCHIVED: "neutral",
};

export const inquiryIdSchema = z.object({ id: z.string().min(1) });

export const inquiryUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(INQUIRY_STATUSES),
  notes: z.string().trim().max(4000, "Please keep your notes under 4,000 characters.").default(""),
});
export type InquiryUpdateInput = z.input<typeof inquiryUpdateSchema>;
