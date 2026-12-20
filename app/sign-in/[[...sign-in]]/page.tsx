import { SignIn } from "@clerk/nextjs";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCurrentUser, isClerkConfigured } from "@/lib/auth/session";
import { getPlatformSettings } from "@/services/settingsService";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPlatformSettings(),
  ]);

  const clerkReady = isClerkConfigured();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <SiteHeader user={user} />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="mb-6 text-center space-y-2">
          <h1 className="text-2xl font-bold text-[#0266FC]">
            Sign in to Campaignner
          </h1>
          <p className="text-sm text-slate-600">
            Continue using Google, Facebook, or X. New citizen accounts are
            automatically provisioned with a personal recommendation link.
          </p>
        </div>

        {clerkReady ? (
          <SignIn
            appearance={{
              elements: {
                card: "shadow-none border border-slate-200 rounded-xl",
              },
            }}
          />
        ) : (
          <div className="w-full rounded-xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-700">
            <p className="font-semibold text-[#0266FC]">
              Clerk Authentication Setup Required
            </p>
            <p className="text-xs leading-relaxed text-slate-600">
              Configure{" "}
              <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">
                NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
              </code>{" "}
              and{" "}
              <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">
                CLERK_SECRET_KEY
              </code>{" "}
              with Google, Facebook, and X OAuth providers enabled in your Clerk
              dashboard.
            </p>
          </div>
        )}
      </main>

      <SiteFooter contactEmail={settings.officialContactEmail} />
    </div>
  );
}
