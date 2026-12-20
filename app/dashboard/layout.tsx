import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const CITIZEN_NAV = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/endorsements", label: "My Endorsements" },
  { href: "/dashboard/sharing", label: "Sharing Activity" },
  { href: "/dashboard/recommendations", label: "Recommendations" },
  { href: "/dashboard/settings", label: "Account Settings" },
];

export default async function CitizenDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in?redirect_url=/dashboard");
  }

  return (
    <DashboardShell
      portalTitle="Citizen Dashboard"
      user={user}
      navItems={CITIZEN_NAV}
    >
      {children}
    </DashboardShell>
  );
}
