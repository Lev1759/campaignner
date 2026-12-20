"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";

export function AppProviders({
  children,
  clerkPublishableKey,
}: {
  children: React.ReactNode;
  clerkPublishableKey?: string;
}) {
  const content = (
    <>
      {children}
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
