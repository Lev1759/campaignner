import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser } from "@/lib/auth/session";
import { CandidateOnboardingClient } from "@/components/candidate-portal/CandidateOnboardingClient";

export const dynamic = "force-dynamic";

export default async function CandidateOnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900">
      <SiteHeader user={user} />
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <CandidateOnboardingClient
          token={token?.trim() || null}
          currentUserEmail={user?.email || null}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
