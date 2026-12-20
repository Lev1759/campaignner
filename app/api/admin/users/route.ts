import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { User } from "@/models";
import { apiError, apiSuccess, escapeRegex } from "@/lib/utils/security";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return apiError("Authentication required", 401);
    return apiError("Administrator access required", 403);
  }

  if (!isMongoConfigured()) {
    return apiSuccess({ users: [], total: 0 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const role = searchParams.get("role");
  const status = searchParams.get("status");
  const fromDate = searchParams.get("from");

  const query: Record<string, unknown> = { deletedAt: null };
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    query.$or = [{ name: rx }, { email: rx }];
  }
  if (role && role !== "all") query.role = role;
  if (status && status !== "all") query.status = status;
  if (fromDate) {
    const parsedDate = new Date(fromDate);
    if (!Number.isNaN(parsedDate.getTime())) {
      query.createdAt = { $gte: parsedDate };
    }
  }

  await connectToDatabase();
  const [users, total] = await Promise.all([
    User.find(query)
      .select("name email role status restrictionReason provider referralCode createdAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),
    User.countDocuments(query),
  ]);

  return apiSuccess({
    users: users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      restrictionReason: u.restrictionReason || "",
      provider: u.provider,
      referralCode: u.referralCode,
      createdAt: u.createdAt.toISOString(),
    })),
    total,
  });
}
