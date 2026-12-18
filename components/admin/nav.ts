export type AdminNavItem = { href: string; label: string; icon: string; ownerOnly?: boolean; badgeKey?: "inquiries" };

/** Sidebar order, as in the brief. Icons are lucide-react names (resolved in AdminShell). */
export const ADMIN_NAV: AdminNavItem[] = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/inquiries", label: "Inquiries", icon: "Inbox", badgeKey: "inquiries" },
  { href: "/admin/pages", label: "Pages", icon: "FileText" },
  { href: "/admin/dishes", label: "Menus & Dishes", icon: "UtensilsCrossed" },
  { href: "/admin/experiences", label: "Experiences", icon: "ConciergeBell" },
  { href: "/admin/gallery", label: "Gallery", icon: "Images" },
  { href: "/admin/reviews", label: "Reviews", icon: "Quote" },
  { href: "/admin/press", label: "Press & Awards", icon: "Newspaper" },
  { href: "/admin/journey", label: "Journey", icon: "Milestone" },
  { href: "/admin/numbers", label: "Numbers", icon: "Hash" },
  { href: "/admin/faqs", label: "FAQs", icon: "CircleHelp" },
  { href: "/admin/media", label: "Media Library", icon: "FolderOpen" },
  { href: "/admin/navigation", label: "Navigation", icon: "Menu" },
  { href: "/admin/settings", label: "Site Settings", icon: "Settings" },
  { href: "/admin/theme", label: "Theme & Colours", icon: "Palette" },
  { href: "/admin/account", label: "Account", icon: "UserCog" },
  { href: "/admin/users", label: "Admin users", icon: "Users", ownerOnly: true },
];
