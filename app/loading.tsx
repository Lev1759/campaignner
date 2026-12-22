import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-label="Loading page">
      {/* Full-page mobile splash screen while loading */}
      <div className="md:hidden fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0266FC] px-6 text-white">
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/aistudio/Campaignner-logo-main_39b6fb8b.png"
            alt="Campaignner"
            referrerPolicy="no-referrer"
            className="h-24 w-24 animate-pulse rounded-2xl object-contain"
          />
          <p className="mt-5 text-xl font-extrabold tracking-tight text-white">
            Campaignner
          </p>
          <p className="mt-1.5 text-xs font-medium text-white/85">
            Your Voice. Your Support. Your Choice.
          </p>
        </div>
      </div>

      {/* Clean desktop skeleton loader */}
      <div className="hidden md:block min-h-[60vh] w-full bg-[#f8fafc] px-4 py-12 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <div className="flex items-center gap-3 text-sm font-medium text-[#0266FC]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <span>Loading page…</span>
          </div>

          <div className="space-y-3">
            <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200/80" />
            <div className="h-4 w-full max-w-xl animate-pulse rounded bg-slate-200/60" />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
