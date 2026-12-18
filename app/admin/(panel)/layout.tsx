import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePageAdmin();
  const [site, inquiries] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "default" }, select: { siteName: true } }),
    prisma.inquiry.count({ where: { status: "NEW" } }),
  ]);
  return (
    <AdminShell user={{ name: admin.name, email: admin.email, role: admin.role }} siteName={site?.siteName ?? "Your website"} badges={{ inquiries }}>
      {children}
    </AdminShell>
  );
}
