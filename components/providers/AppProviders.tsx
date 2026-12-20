"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { NavigationProgress } from "@/components/navigation/NavigationProgress";
import { PullToRefresh } from "@/components/navigation/PullToRefresh";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

export function AppProviders({
  children,
  clerkPublishableKey,
}: {
  children: React.ReactNode;
  clerkPublishableKey?: string;
}) {
  const content = (
    <>
      <NavigationProgress />
      <PullToRefresh />
      {children}
      <MobileBottomNav />
      <Toaster position="bottom-right" richColors closeButton />
    </>
  );

  if (clerkPublishableKey && clerkPublishableKey.trim().length > 0) {
    return (
      <ClerkProvider publishableKey={clerkPublishableKey}>
        {content}
      </ClerkProvider>
    );
  }

  return content;
}
