try {
  if (typeof process.loadEnvFile === "function") {
    process.loadEnvFile(".env.local");
  }
} catch {
  // Ignore if .env.local does not exist
}
import mongoose from "mongoose";
import { POLITICAL_PARTIES_DEFAULT } from "../constants/nigeria";
import { User } from "../models/User";
import { Party } from "../models/Party";
import { PlatformSettings } from "../models/PlatformSettings";
import { AuditLog } from "../models/AuditLog";

async function seedAdmin() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error("MONGODB_URI is required to run seed-admin.ts");
    process.exit(1);
  }

  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL ||
    process.env.ADMIN_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();

  const adminClerkUserId = process.env.SEED_ADMIN_CLERK_USER_ID?.trim();
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || "Platform Administrator";

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  // 1. Seed default Nigerian political parties if absent
  for (const party of POLITICAL_PARTIES_DEFAULT) {
    await Party.updateOne(
      { abbreviation: party.abbreviation },
      {
        $setOnInsert: {
          name: party.name,
          abbreviation: party.abbreviation,
          status: "active",
        },
      },
      { upsert: true }
    );
  }
  console.log(`Seeded/verified ${POLITICAL_PARTIES_DEFAULT.length} political parties.`);

  // 2. Ensure default PlatformSettings singleton exists
  await PlatformSettings.updateOne(
    { key: "default" },
    { $setOnInsert: { key: "default" } },
    { upsert: true }
  );
  console.log("PlatformSettings initialized.");

  // 3. Provision or promote Administrator account
  if (!adminEmail) {
    console.warn(
      "Skipping admin user provisioning: set SEED_ADMIN_EMAIL (and optionally SEED_ADMIN_CLERK_USER_ID) to provision an administrator."
    );
  } else {
    const existingByEmail = await User.findOne({ email: adminEmail });
    if (existingByEmail) {
      existingByEmail.role = "admin";
      existingByEmail.status = "active";
      if (adminClerkUserId && existingByEmail.clerkUserId.startsWith("pending_")) {
        existingByEmail.clerkUserId = adminClerkUserId;
      }
      await existingByEmail.save();
      console.log(`Promoted existing user ${adminEmail} to admin.`);
    } else if (adminClerkUserId) {
      await User.create({
        clerkUserId: adminClerkUserId,
        name: adminName,
        email: adminEmail,
        role: "admin",
        status: "active",
        referralCode: "ADMIN001",
        provider: "google",
      });
      console.log(`Created admin user ${adminEmail} (${adminClerkUserId}).`);
    } else {
      console.warn(
        `User ${adminEmail} not found in MongoDB yet. Sign in once via Clerk with ${adminEmail}, then re-run this script (or pass SEED_ADMIN_CLERK_USER_ID).`
      );
    }

    await AuditLog.create({
      actorEmail: adminEmail,
      actorRole: "system",
      action: "ADMIN_SEED_EXECUTED",
      targetType: "User",
      targetId: adminEmail,
      timestamp: new Date(),
    });
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seedAdmin().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
