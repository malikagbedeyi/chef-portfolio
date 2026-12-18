"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createSession, getClientIp, hashPassword, verifyPassword } from "@/lib/auth";
import { checkLoginLock, recordLoginAttempt } from "@/lib/rate-limit";
import { passwordSchema, profileSchema } from "@/lib/validators/account";
import { adminAction, UserError } from "@/server/actions/_helpers";

/** Checks the person's current password. Wrong guesses count towards the same lock as signing in. */
async function confirmCurrentPassword(userId: string, email: string, password: string, field = "currentPassword") {
  const ip = await getClientIp();
  const lock = await checkLoginLock(email, ip);
  if (lock.locked) {
    throw new UserError(`Too many wrong tries. For your safety, please wait ${lock.minutes} minute${lock.minutes === 1 ? "" : "s"} and try again.`);
  }
  const user = await prisma.adminUser.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  const ok = !!user && (await verifyPassword(password, user.passwordHash));
  if (!ok) {
    await recordLoginAttempt(email, ip, false);
    throw new UserError("That password isn't right.", { [field]: "That password isn't right." });
  }
}

/** Change the signed-in person's name and email. Changing the email needs the current password. */
export const updateProfile = adminAction(profileSchema, async ({ name, email, currentPassword }, admin) => {
  const emailChanged = email !== admin.email;
  if (emailChanged) {
    if (!currentPassword) {
      throw new UserError("Please enter your current password to change your email.", { currentPassword: "Please enter your current password." });
    }
    const taken = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
    if (taken && taken.id !== admin.id) {
      throw new UserError("Someone else already uses that email address.", { email: "Someone else already uses that email address." });
    }
    await confirmCurrentPassword(admin.id, admin.email, currentPassword);
  }
  const updated = await prisma.adminUser.update({ where: { id: admin.id }, data: { name, email }, select: { id: true, email: true, role: true } });
  // The sign-in cookie carries the email, so issue a fresh one.
  if (emailChanged) await createSession(updated);
  // The name shown in the dashboard's corner menu comes from the layout.
  revalidatePath("/admin", "layout");
  return {
    message: emailChanged ? "Your details are saved. Use the new email next time you sign in." : "Your details are saved.",
    audit: {
      action: "updated",
      entity: "AdminUser",
      entityId: admin.id,
      summary: emailChanged ? "Changed their name and email address" : name !== admin.name ? "Changed their name" : "Saved their account details",
    },
  };
});

/** Change the signed-in person's password and keep them signed in. */
export const changePassword = adminAction(passwordSchema, async ({ currentPassword, newPassword }, admin) => {
  await confirmCurrentPassword(admin.id, admin.email, currentPassword);
  if (newPassword === currentPassword) {
    throw new UserError("Please choose a password that is different from your current one.", { newPassword: "Please choose a different password." });
  }
  const passwordHash = await hashPassword(newPassword);
  await prisma.adminUser.update({ where: { id: admin.id }, data: { passwordHash } });
  await createSession(admin);
  return {
    message: "Your password has been changed.",
    audit: { action: "updated", entity: "AdminUser", entityId: admin.id, summary: "Changed their password" },
  };
});
