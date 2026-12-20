import { getCurrentUser } from "@/lib/auth/session";
import { CitizenSettingsClient } from "@/components/dashboard/CitizenSettingsClient";

export const dynamic = "force-dynamic";

export default async function CitizenSettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          Account Settings &amp; Privacy
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile display name, privacy preferences, and NDPA data
          rights.
        </p>
      </div>

      <CitizenSettingsClient
        initialName={user.name}
        email={user.email}
        provider={user.provider}
        role={user.role}
        createdAt={user.createdAt}
        initialAllowAnalytics={user.privacyPreferences.allowAnonymousAnalytics}
      />
    </div>
  );
}
