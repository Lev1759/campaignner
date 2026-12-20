import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getCurrentUser, getEffectiveAdminUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/candidates", label: "Candidates" },
  { href: "/admin/candidate-requests", label: "Candidate Requests" },
  { href: "/admin/parties", label: "Political Parties" },
  { href: "/admin/content", label: "Content Moderation" },
  { href: "/admin/analytics", label: "Platform Analytics" },
  { href: "/admin/settings", label: "Platform Settings" },
  { href: "/admin/audit-logs", label: "Audit Logs" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isDevPreview } = await getEffectiveAdminUser();
  if (!user) {
    const realUser = await getCurrentUser();
    if (!realUser) {
      redirect("/sign-in?redirect_url=/admin");
    }
    redirect("/dashboard");
  }

  return (
    <DashboardShell
      portalTitle="Admin Console"
      user={user}
      navItems={ADMIN_NAV}
      isDevPreview={isDevPreview}
    >
      {children}
    </DashboardShell>
  );
}
