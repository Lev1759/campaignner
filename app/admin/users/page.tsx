import { connectToDatabase, isMongoConfigured } from "@/lib/db/mongoose";
import { User } from "@/models";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  let initialUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: "citizen" | "candidate" | "admin";
    status: "active" | "suspended" | "restricted";
    restrictionReason: string;
    provider: string;
    referralCode: string;
    createdAt: string;
  }> = [];

  if (isMongoConfigured()) {
    await connectToDatabase();
    const docs = await User.find({ deletedAt: null })
      .select("name email role status restrictionReason provider referralCode createdAt")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    initialUsers = docs.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      restrictionReason: u.restrictionReason || "",
      provider: u.provider,
      referralCode: u.referralCode,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0266FC]">
          User Accounts
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search registered citizens, candidates, and administrators, and manage
          endorsement restrictions or suspensions.
        </p>
      </div>

      <AdminUsersClient initialUsers={initialUsers} />
    </div>
  );
}
