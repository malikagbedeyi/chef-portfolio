/**
 * Create (or update) a dashboard user from the command line. For emergencies and first-time setup.
 *
 *   npm run admin:create                       (asks for each detail)
 *   npm run admin:create -- --from-env         (uses ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD from .env)
 *   npm run admin:create -- --email me@example.com --password "a long password" --name "Chef" --role OWNER
 *   Add --yes to overwrite an existing user without being asked.
 */
import bcrypt from "bcryptjs";
import { createScriptPrisma } from "./_db";
import { ask, askHidden, confirm, emailProblem, fail, parseFlags, passwordProblem } from "./_cli";

async function main() {
  const { values, switches } = parseFlags(process.argv.slice(2));
  const fromEnv = switches.has("from-env");

  let email = (values.email ?? (fromEnv ? process.env.ADMIN_EMAIL : undefined) ?? "").trim().toLowerCase();
  let name = (values.name ?? (fromEnv ? process.env.ADMIN_NAME : undefined) ?? "").trim();
  let password = values.password ?? (fromEnv ? process.env.ADMIN_PASSWORD : undefined) ?? "";
  const roleInput = (values.role ?? "OWNER").toUpperCase();
  if (roleInput !== "OWNER" && roleInput !== "EDITOR") fail("--role must be OWNER or EDITOR.");
  const role: "OWNER" | "EDITOR" = roleInput;

  if (!email) email = (await ask("Email address")).toLowerCase();
  const emailError = emailProblem(email);
  if (emailError) fail(emailError);
  if (!name) name = await ask("Name", "Owner");
  if (!password) {
    password = await askHidden("Password (at least 10 characters)");
    if (password !== (await askHidden("Type the password again"))) fail("The two passwords don't match.");
  }
  const passwordError = passwordProblem(password);
  if (passwordError) fail(passwordError);

  const prisma = createScriptPrisma();
  try {
    const existing = await prisma.adminUser.findUnique({ where: { email } });
    if (existing && !switches.has("yes") && !(await confirm(`${email} already exists (${existing.role}). Replace their name, role and password?`))) {
      console.log("Nothing was changed.");
      return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    if (existing) {
      await prisma.adminUser.update({ where: { email }, data: { name, role, passwordHash } });
      await prisma.loginAttempt.deleteMany({ where: { email } });
      console.log(`Updated ${email} (${role}). They can sign in with the new password.`);
    } else {
      await prisma.adminUser.create({ data: { email, name, role, passwordHash } });
      console.log(`Created ${email} (${role}). They can now sign in at /admin/login.`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => fail(err instanceof Error ? err.message : String(err)));
