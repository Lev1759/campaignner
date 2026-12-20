import { NextResponse, type NextRequest } from "next/server";
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/candidate/dashboard(.*)",
  "/candidate/profile(.*)",
  "/candidate/content(.*)",
  "/candidate/analytics(.*)",
  "/candidate/onboarding(.*)",
  "/admin(.*)",
  "/api/admin(.*)",
  "/api/users(.*)",
  "/api/candidate/profile(.*)",
  "/api/campaign-content(.*)",
]);

const isAdminPreviewRoute = createRouteMatcher([
  "/admin(.*)",
  "/api/admin(.*)",
]);

const isDevAdminPreview = process.env.NODE_ENV === "development";

const isClerkReady = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
    process.env.CLERK_SECRET_KEY?.trim()
);

const clerkHandler = clerkMiddleware(async (auth, req) => {
  if (isDevAdminPreview && isAdminPreviewRoute(req)) {
    return;
  }
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export default function middleware(req: NextRequest, event: unknown) {
  if (!isClerkReady) {
    return NextResponse.next();
  }
  return clerkHandler(req, event as never);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
