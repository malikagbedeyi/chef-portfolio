import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 10;

export const newPasswordField = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Please use at least ${MIN_PASSWORD_LENGTH} characters.`)
  .max(200, "That password is too long.");

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(80, "That name is too long."),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(200),
  /** Only needed when the email address changes. */
  currentPassword: z.string().max(200).default(""),
});
export type ProfileInput = z.input<typeof profileSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Please enter your current password.").max(200),
    newPassword: newPasswordField,
    confirmPassword: z.string().min(1, "Please type the new password again."),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "The two passwords don't match." });
export type PasswordInput = z.input<typeof passwordSchema>;
