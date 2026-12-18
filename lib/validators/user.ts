import { z } from "zod";
import { newPasswordField } from "@/lib/validators/account";

export const ADMIN_ROLES = ["OWNER", "EDITOR"] as const;
export type AdminRoleValue = (typeof ADMIN_ROLES)[number];

export const ROLE_LABEL: Record<AdminRoleValue, string> = { OWNER: "Owner", EDITOR: "Editor" };
export const ROLE_HELP: Record<AdminRoleValue, string> = {
  OWNER: "Owner can also manage other users",
  EDITOR: "Editor can change content only",
};

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Please enter their name.").max(80, "That name is too long."),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  role: z.enum(ADMIN_ROLES),
  password: newPasswordField,
});
export type CreateUserInput = z.input<typeof createUserSchema>;

export const setRoleSchema = z.object({ id: z.string().min(1), role: z.enum(ADMIN_ROLES) });
export const removeUserSchema = z.object({ id: z.string().min(1) });
