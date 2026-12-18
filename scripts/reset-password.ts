/**
 * Set a new password for an existing dashboard user, and unlock their account if it was locked
 * after too many wrong tries. For when someone is locked out.
 *
 *   npm run admin:reset-password                                   (asks for the email and the new password)
 *   npm run admin:reset-password -- --email me@example.com --password "a new long password"
 */
import bcrypt from "bcryptjs";
import { createScriptPrisma } from "./_db";
import { ask, askHidden, emailProblem, fail, parseFlags, passwordProblem } from "./_cli";

async function main() {
  const { values } = parseFlags(process.argv.slice(2));

  let email = (values.email ?? "").trim().toLowerCase();
  if (!email) email = (await ask("Email address of the user")).toLowerCase();
  const emailError = emailProblem(email);
  if (emailError) fail(emailError);

  const prisma = createScriptPrisma();
  try {
    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user) {
      const others = await prisma.adminUser.findMany({ select: { email: true }, orderBy: { createdAt: "asc" } });
      fail(`No user with the email ${email}.${others.length ? ` Existing users: ${others.map((o) => o.email).join(", ")}.` : " There are no users yet. Run `npm run admin:create` first."}`);
    }

    let password = values.password ?? "";
    if (!password) {
      password = await askHidden("New password (at least 10 characters)");
      if (password !== (await askHidden("Type the new password again"))) fail("The two passwords don't match.");
    }
    const passwordError = passwordProblem(password);
    if (passwordError) fail(passwordError);

    await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
    const cleared = await prisma.loginAttempt.deleteMany({ where: { email } });
    console.log(`The password for ${email} has been changed.${cleared.count ? " Their sign-in lock was cleared too." : ""}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err: unknown) => fail(err instanceof Error ? err.message : String(err)));
