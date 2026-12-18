"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { inquiryIdSchema, inquiryUpdateSchema, INQUIRY_STATUS_LABEL } from "@/lib/validators/inquiry";
import { adminAction, UserError } from "@/server/actions/_helpers";

/** The sidebar badge is read in the dashboard layout, so refresh it after every change. */
function refreshBadge() {
  revalidatePath("/admin", "layout");
}

/** Save the status and private notes of an inquiry. */
export const saveInquiry = adminAction(inquiryUpdateSchema, async ({ id, status, notes }) => {
  const existing = await prisma.inquiry.findUnique({ where: { id }, select: { name: true, status: true } });
  if (!existing) throw new UserError("That inquiry no longer exists. Please refresh the page.");
  await prisma.inquiry.update({ where: { id }, data: { status, notes: notes || null } });
  refreshBadge();
  const statusChanged = existing.status !== status;
  return {
    message: "Inquiry saved.",
    audit: {
      action: "updated",
      entity: "Inquiry",
      entityId: id,
      summary: statusChanged
        ? `Marked the inquiry from ${existing.name} as ${INQUIRY_STATUS_LABEL[status].toLowerCase()}`
        : `Updated the notes on the inquiry from ${existing.name}`,
    },
  };
});

/** Opening a new inquiry marks it as read. Quiet: no toast and no entry in "Recent changes". */
export const markInquiryRead = adminAction(inquiryIdSchema, async ({ id }) => {
  await prisma.inquiry.updateMany({ where: { id, status: "NEW" }, data: { status: "READ" } });
  refreshBadge();
  return { message: "" };
});

export const deleteInquiry = adminAction(inquiryIdSchema, async ({ id }) => {
  const existing = await prisma.inquiry.findUnique({ where: { id }, select: { name: true } });
  if (!existing) throw new UserError("That inquiry was already removed.");
  await prisma.inquiry.delete({ where: { id } });
  refreshBadge();
  return {
    message: "Inquiry deleted.",
    audit: { action: "deleted", entity: "Inquiry", entityId: id, summary: `Deleted the inquiry from ${existing.name}` },
  };
});
