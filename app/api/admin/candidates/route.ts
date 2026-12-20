import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Candidate } from "@/models";
import { adminCandidateCreateSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { emitCandidateUpdate } from "@/lib/events/candidateBus";
import {
  apiError,
  apiSuccess,
  escapeRegex,
  isValidObjectId,
  sanitizeMongoInput,
  slugify,
} from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) {
    return apiSuccess({ candidates: [] });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status");
  const state = searchParams.get("state");
  const position = searchParams.get("position");
  const partyId = searchParams.get("partyId");

  const query: Record<string, unknown> = {};
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    query.$or = [{ fullName: rx }, { constituency: rx }];
  }
  if (status && status !== "all") query.status = status;
  if (state && state !== "all") query.state = state;
  if (position && position !== "all") query.position = position;
  if (partyId && partyId !== "all" && isValidObjectId(partyId)) {
    query.partyId = partyId;
  }

  await connectToDatabase();
  const docs = await Candidate.find(query)
    .populate("partyId", "name abbreviation")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return apiSuccess({
    candidates: docs.map((c) => ({
      id: String(c._id),
      fullName: c.fullName,
      slug: c.slug,
      image: c.image,
      party: c.partyId,
      position: c.position,
      state: c.state,
      constituency: c.constituency,
      electionCycle: c.electionCycle,
      status: c.status,
      verification: c.verification,
      featured: c.featured,
      publishingSuspended: c.publishingSuspended,
      endorsementCount: c.endorsementCount,
      shareCount: c.shareCount,
      createdAt: c.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  let adminUser;
  try {
    adminUser = await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiError("Database not configured", 503);

  const rawBody = await req.json().catch(() => null);
  const parsed = adminCandidateCreateSchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError(
      "Validation failed",
      400,
      parsed.error.flatten().fieldErrors as Record<string, string[]>
    );
  }

  await connectToDatabase();

  const data = parsed.data;
  if (!isValidObjectId(data.partyId)) {
    return apiError("Valid partyId is required", 400);
  }

  const baseSlug = slugify(data.fullName) || "candidate";
  let slug = baseSlug;
  let counter = 1;
  while (await Candidate.exists({ slug })) {
    slug = `${baseSlug}-${counter++}`;
  }

  const created = await Candidate.create({
    fullName: data.fullName,
    slug,
    partyId: data.partyId,
    position: data.position,
    state: data.state,
    constituency: data.constituency,
    electionCycle: data.electionCycle,
    bio: data.bio,
    campaignStatement: data.campaignStatement,
    manifesto: data.manifesto,
    image: data.image || undefined,
    website: data.website || undefined,
    status: data.status,
    verification: data.verification,
    featured: data.featured,
  });

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "CANDIDATE_CREATED",
    targetType: "Candidate",
    targetId: String(created._id),
    metadata: { fullName: created.fullName, slug: created.slug },
  });

  emitCandidateUpdate({ candidateId: String(created._id), reason: "created" });

  return apiSuccess({ id: String(created._id), slug: created.slug }, 201);
}
