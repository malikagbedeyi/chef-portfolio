import "server-only";
import { prisma } from "@/lib/prisma";

export type AuditInput = {
  userId?: string | null;
  action: string; // "created" | "updated" | "deleted" | "reordered" ...
  entity: string; // "Dish", "Theme" ...
  entityId?: string | null;
  summary: string; // plain sentence for "Recent changes"
};

export async function logAudit(a: AuditInput) {
  await prisma.auditLog.create({
    data: { userId: a.userId ?? null, action: a.action, entity: a.entity, entityId: a.entityId ?? null, summary: a.summary },
  });
}
