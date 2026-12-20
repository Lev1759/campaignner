import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { Party } from "@/models";
import { adminPartySchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/services/auditService";
import { apiError, apiSuccess, sanitizeMongoInput } from "@/lib/utils/security";

export async function GET() {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) return apiSuccess({ parties: [] });

  await connectToDatabase();
  const parties = await Party.find({}).sort({ abbreviation: 1 }).lean();

  return apiSuccess({
    parties: parties.map((p) => ({
      id: String(p._id),
      name: p.name,
      abbreviation: p.abbreviation,
      logo: p.logo,
      description: p.description || "",
      status: p.status,
      createdAt: p.createdAt.toISOString(),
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
  const parsed = adminPartySchema.safeParse(sanitizeMongoInput(rawBody));
  if (!parsed.success) {
    return apiError("Invalid party details", 400);
  }

  await connectToDatabase();

  const exists = await Party.exists({
    abbreviation: parsed.data.abbreviation.toUpperCase(),
  });
  if (exists) {
    return apiError("A political party with this abbreviation already exists", 409);
  }

  const created = await Party.create({
    name: parsed.data.name,
    abbreviation: parsed.data.abbreviation.toUpperCase(),
    logo: parsed.data.logo || undefined,
    logoPublicId: parsed.data.logoPublicId || undefined,
    description: parsed.data.description || undefined,
    status: parsed.data.status,
  });

  await recordAuditLog({
    actorId: adminUser.id,
    actorEmail: adminUser.email,
    actorRole: adminUser.role,
    action: "PARTY_CREATED",
    targetType: "Party",
    targetId: String(created._id),
    metadata: { abbreviation: created.abbreviation },
  });

  return apiSuccess({ id: String(created._id) }, 201);
}
