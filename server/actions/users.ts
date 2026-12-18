"use server";

import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { createUserSchema, removeUserSchema, ROLE_LABEL, setRoleSchema } from "@/lib/validators/user";
import { adminAction, UserError } from "@/server/actions/_helpers";

const OWNER_ONLY = { ownerOnly: true } as const;

export const createAdminUser = adminAction(
  createUserSchema,
  async ({ name, email, role, password }) => {
    const taken = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
    if (taken) throw new UserError("Someone already uses that email address.", { email: "Someone already uses that email address." });
    const user = await prisma.adminUser.create({ data: { name, email, role, passwordHash: await hashPassword(password) }, select: { id: true } });
    return {
      message: `${name} can now sign in.`,
      data: { id: user.id },
      audit: { action: "created", entity: "AdminUser", entityId: user.id, summary: `Added ${name} as an ${ROLE_LABEL[role]}` },
    };
  },
  OWNER_ONLY,
);

export const setAdminRole = adminAction(
  setRoleSchema,
  async ({ id, role }, admin) => {
    const target = await prisma.adminUser.findUnique({ where: { id }, select: { name: true, role: true } });
    if (!target) throw new UserError("That person no longer exists. Please refresh the page.");
    if (target.role === role) return { message: `${target.name} is already an ${ROLE_LABEL[role]}.` };
    if (id === admin.id) throw new UserError("You can't change your own role. Ask another owner to do it.");
    if (target.role === "OWNER") {
      const owners = await prisma.adminUser.count({ where: { role: "OWNER" } });
      if (owners <= 1) throw new UserError("There must always be at least one owner.");
    }
    await prisma.adminUser.update({ where: { id }, data: { role } });
    return {
      message: `${target.name} is now an ${ROLE_LABEL[role]}.`,
      audit: { action: "updated", entity: "AdminUser", entityId: id, summary: `Changed ${target.name} to an ${ROLE_LABEL[role]}` },
    };
  },
  OWNER_ONLY,
);

export const removeAdminUser = adminAction(
  removeUserSchema,
  async ({ id }, admin) => {
    if (id === admin.id) throw new UserError("You can't remove yourself.");
    const target = await prisma.adminUser.findUnique({ where: { id }, select: { name: true, email: true, role: true } });
    if (!target) throw new UserError("That person was already removed.");
    if (target.role === "OWNER") {
      const owners = await prisma.adminUser.count({ where: { role: "OWNER" } });
      if (owners <= 1) throw new UserError("There must always be at least one owner.");
    }
    await prisma.adminUser.delete({ where: { id } });
    return {
      message: `${target.name} was removed.`,
      audit: { action: "deleted", entity: "AdminUser", entityId: id, summary: `Removed ${target.name} from the dashboard` },
    };
  },
  OWNER_ONLY,
);
