import { auth, currentUser } from "@clerk/nextjs/server";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate, Referral, User, type IUser } from "@/models";
import {
  generateCandidateReferralCode,
  getActiveReferralCookie,
} from "@/lib/referral";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildCitizenWelcomeEmail } from "@/lib/email/templates";
import { logServerEvent } from "@/lib/utils/security";
import type { AuthProvider, UserRole, UserStatus } from "@/types";

export interface AuthenticatedUser {
  id: string;
  clerkUserId: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  referralCode: string;
  provider: AuthProvider;
  privacyPreferences: {
    allowAnonymousAnalytics: boolean;
  };
  createdAt: string;
}

export function isClerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() &&
      process.env.CLERK_SECRET_KEY?.trim()
  );
}

function resolveProvider(clerkUser: Awaited<ReturnType<typeof currentUser>>): AuthProvider {
  const external = clerkUser?.externalAccounts?.[0]?.provider?.toLowerCase() || "";
  if (external.includes("facebook")) return "facebook";
  if (external.includes("twitter") || external === "oauth_x" || external.includes("x")) {
    return "x";
  }
  return "google";
}

function serializeUser(doc: IUser): AuthenticatedUser {
  return {
    id: String(doc._id),
    clerkUserId: doc.clerkUserId,
    name: doc.name,
    email: doc.email,
    avatar: doc.avatar,
    role: doc.role,
    status: doc.status,
    referralCode: doc.referralCode,
    provider: doc.provider,
    privacyPreferences: {
      allowAnonymousAnalytics: doc.privacyPreferences?.allowAnonymousAnalytics ?? true,
    },
    createdAt: doc.createdAt.toISOString(),
  };
}

async function generateUniqueReferralCode(name: string): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const candidate = generateCandidateReferralCode(name);
    const exists = await User.exists({ referralCode: candidate });
    if (!exists) return candidate;
  }
  return generateCandidateReferralCode("USER") + Math.floor(10 + Math.random() * 89);
}

export async function provisionUserFromClerk(params: {
  clerkUserId: string;
  name: string;
  email: string;
  avatar?: string;
  provider: AuthProvider;
}): Promise<IUser> {
  const existing = await User.findOne({ clerkUserId: params.clerkUserId });
  if (existing) {
    return existing;
  }

  const normalizedEmail = params.email.toLowerCase().trim();
  const referralCode = await generateUniqueReferralCode(params.name);

  // Check active signed referral cookie for first-touch attribution
  let referredByUserId: IUser["_id"] | null = null;
  let activeReferralPayload = null;
  try {
    activeReferralPayload = await getActiveReferralCookie();
    if (activeReferralPayload) {
      const referrer = await User.findOne({
        referralCode: activeReferralPayload.referralCode.toUpperCase(),
        status: { $ne: "suspended" },
        deletedAt: null,
      });
      if (referrer && referrer.email.toLowerCase() !== normalizedEmail) {
        referredByUserId = referrer._id;
      }
    }
  } catch {
    // Cookies may not be available in webhook context
  }

  const user = await User.create({
    clerkUserId: params.clerkUserId,
    name: params.name.trim() || "Campaignner Citizen",
    email: normalizedEmail,
    avatar: params.avatar,
    role: "citizen",
    status: "active",
    referralCode,
    referredBy: referredByUserId,
    provider: params.provider,
    consent: {
      termsAccepted: true,
      privacyAccepted: true,
      acceptedAt: new Date(),
    },
  });

  if (referredByUserId && activeReferralPayload) {
    await Referral.findOneAndUpdate(
      {
        referralCode: activeReferralPayload.referralCode.toUpperCase(),
        anonymousSessionId: activeReferralPayload.sessionId,
        registrationStatus: "visited",
      },
      {
        $set: {
          referredUserId: user._id,
          registrationStatus: "registered",
          convertedAt: new Date(),
        },
      }
    ).catch((err) => {
      logServerEvent("warn", "referral", "Failed to attribute referral on signup", {
        error: err instanceof Error ? err.message : String(err),
      });
    });
  }

  const welcome = buildCitizenWelcomeEmail(user.name, user.referralCode);
  await sendTransactionalEmail({
    to: user.email,
    subject: welcome.subject,
    html: welcome.html,
    dedupeKey: `welcome:${user.clerkUserId}`,
  });

  return user;
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  if (!isClerkConfigured() || !isMongoConfigured()) {
    return null;
  }

  try {
    const { userId } = await auth();
    if (!userId) return null;

    const db = await connectToDatabase();
    if (!db) return null;

    let user: IUser | null = await User.findOne({
      clerkUserId: userId,
      deletedAt: null,
    });

    if (!user) {
      const clerkUser = await currentUser();
      if (!clerkUser) return null;
      const email =
        clerkUser.primaryEmailAddress?.emailAddress ||
        clerkUser.emailAddresses?.[0]?.emailAddress;
      if (!email) return null;

      const fullName =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
        clerkUser.username ||
        email.split("@")[0];

      user = await provisionUserFromClerk({
        clerkUserId: userId,
        name: fullName,
        email,
        avatar: clerkUser.imageUrl,
        provider: resolveProvider(clerkUser),
      });
    }

    if (user.status === "suspended") {
      return null;
    }

    return serializeUser(user);
  } catch (err) {
    logServerEvent("error", "auth", "Failed to resolve current user", {
      error: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export const DEV_ADMIN_PREVIEW_EMAIL = "dev-preview@local";

export function isDevAdminPreviewEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

function buildDevAdminPreviewUser(): AuthenticatedUser {
  return {
    id: "dev-admin-preview",
    clerkUserId: "dev_admin_preview",
    name: "Dev Admin Preview",
    email: DEV_ADMIN_PREVIEW_EMAIL,
    role: "admin",
    status: "active",
    referralCode: "DEVADMIN",
    provider: "google",
    privacyPreferences: {
      allowAnonymousAnalytics: false,
    },
    createdAt: new Date().toISOString(),
  };
}

export async function getEffectiveAdminUser(): Promise<{
  user: AuthenticatedUser | null;
  isDevPreview: boolean;
}> {
  const realUser = await getCurrentUser();
  if (realUser && realUser.role === "admin") {
    return { user: realUser, isDevPreview: false };
  }

  if (isDevAdminPreviewEnabled()) {
    if (realUser) {
      return {
        user: { ...realUser, role: "admin" },
        isDevPreview: true,
      };
    }
    return { user: buildDevAdminPreviewUser(), isDevPreview: true };
  }

  return { user: null, isDevPreview: false };
}

export async function requireAdmin(): Promise<AuthenticatedUser> {
  const { user } = await getEffectiveAdminUser();
  if (user) {
    return user;
  }
  const realUser = await getCurrentUser();
  if (!realUser) {
    throw new Error("UNAUTHORIZED");
  }
  throw new Error("FORBIDDEN");
}

export async function requireCandidateAccess() {
  const user = await requireAuth();
  if (user.role !== "candidate" && user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  await connectToDatabase();

  const candidate = await Candidate.findOne({
    $or: [{ ownerUserId: user.id }, { campaignManagers: user.id }],
    status: { $ne: "archived" },
  });

  if (!candidate && user.role !== "admin") {
    throw new Error("CANDIDATE_NOT_FOUND");
  }

  return { user, candidate };
}
