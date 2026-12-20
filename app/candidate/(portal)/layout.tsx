import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const CANDIDATE_NAV = [
  { href: "/candidate/dashboard", label: "Overview" },
  { href: "/candidate/profile", label: "Campaign Profile" },
  { href: "/candidate/content", label: "Campaign Materials" },
  { href: "/candidate/analytics", label: "Campaign Analytics" },
];

export default async function CandidatePortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in?redirect_url=/candidate/dashboard");
  }
  if (user.role !== "candidate" && user.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <DashboardShell
      portalTitle="Candidate Portal"
      user={user}
      navItems={CANDIDATE_NAV}
    >
      {children}
    </DashboardShell>
  );
}
