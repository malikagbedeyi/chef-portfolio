import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { UsersManager } from "@/components/admin/users/UsersManager";
import { timeAgo } from "@/lib/admin-format";

export const metadata: Metadata = { title: "Admin users" };

export default async function UsersPage() {
  const admin = await getAdmin();
  if (!admin || admin.role !== "OWNER") notFound();
  const users = await prisma.adminUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, role: true, lastLoginAt: true },
  });
  return (
    <>
      <PageHeader title="Admin users" description="The people who can sign in to this dashboard. Owners can also manage other users. Editors can change content only." />
      <UsersManager
        meId={admin.id}
        users={users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, lastSignIn: u.lastLoginAt ? timeAgo(u.lastLoginAt) : "Not yet" }))}
      />
    </>
  );
}
