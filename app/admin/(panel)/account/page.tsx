import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/PageHeader";
import { AccountForms } from "@/components/admin/account/AccountForms";
import { requirePageAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const admin = await requirePageAdmin();
  return (
    <>
      <PageHeader title="Your account" description="Change your name, the email you sign in with, or your password." />
      <AccountForms key={`${admin.name}|${admin.email}`} name={admin.name} email={admin.email} />
    </>
  );
}
