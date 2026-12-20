import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db/mongoose";
import { Candidate, Endorsement, Notification, User } from "@/models";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { buildEndorsementConfirmationEmail } from "@/lib/email/templates";
import { isValidObjectId } from "@/lib/utils/security";

export interface EndorsementActionResult {
  status: "active" | "withdrawn";
  endorsementCount: number;
  changed: boolean;
}

export async function endorseCandidate(
  userId: string,
  candidateId: string
): Promise<EndorsementActionResult> {
  if (!isValidObjectId(userId) || !isValidObjectId(candidateId)) {
    throw new Error("INVALID_ID");
  }

  await connectToDatabase();

  const [user, candidate] = await Promise.all([
    User.findById(userId),
    Candidate.findOne({ _id: candidateId, status: "approved" }),
  ]);

  if (!user || user.status === "suspended") {
    throw new Error("UNAUTHORIZED");
  }
  if (user.status === "restricted") {
    throw new Error("ENDORSEMENT_RESTRICTED");
  }
  if (!candidate) {
    throw new Error("CANDIDATE_NOT_FOUND");
  }

  const uId = new mongoose.Types.ObjectId(userId);
  const cId = new mongoose.Types.ObjectId(candidateId);
  const now = new Date();

  const existing = await Endorsement.findOne({ userId: uId, candidateId: cId });

  if (!existing) {
    try {
      await Endorsement.create({
        userId: uId,
        candidateId: cId,
        status: "active",
        endorsedAt: now,
        withdrawnAt: null,
      });

      const updatedCandidate = await Candidate.findByIdAndUpdate(
        cId,
        { $inc: { endorsementCount: 1 } },
        { new: true }
      );

      await Notification.create({
        userId: uId,
        type: "endorsement",
        title: `Endorsed ${candidate.fullName}`,
        message: `Your voluntary public endorsement for ${candidate.fullName} has been recorded.`,
      });

      const emailTpl = buildEndorsementConfirmationEmail(
        user.name,
        candidate.fullName,
        candidate.slug
      );
      await sendTransactionalEmail({
        to: user.email,
        subject: emailTpl.subject,
        html: emailTpl.html,
        dedupeKey: `endorse:${userId}:${candidateId}:${Math.floor(now.getTime() / 60000)}`,
      });

      return {
        status: "active",
        endorsementCount: updatedCandidate?.endorsementCount ?? candidate.endorsementCount + 1,
        changed: true,
      };
    } catch (err: unknown) {
      // Handle concurrent duplicate creation cleanly
      if (
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code: number }).code === 11000
      ) {
        const current = await Candidate.findById(cId).lean();
        return {
          status: "active",
          endorsementCount: current?.endorsementCount ?? candidate.endorsementCount,
          changed: false,
        };
      }
      throw err;
    }
  }

  if (existing.status === "active") {
    return {
      status: "active",
      endorsementCount: candidate.endorsementCount,
      changed: false,
    };
  }

  // Re-endorse atomically from withdrawn -> active
  const transitioned = await Endorsement.findOneAndUpdate(
    { userId: uId, candidateId: cId, status: "withdrawn" },
    {
      $set: {
        status: "active",
        endorsedAt: now,
        withdrawnAt: null,
      },
    },
    { new: true }
  );

  if (transitioned) {
    const updatedCandidate = await Candidate.findByIdAndUpdate(
      cId,
      { $inc: { endorsementCount: 1 } },
      { new: true }
    );

    const emailTpl = buildEndorsementConfirmationEmail(
      user.name,
      candidate.fullName,
      candidate.slug
    );
    await sendTransactionalEmail({
      to: user.email,
      subject: emailTpl.subject,
      html: emailTpl.html,
      dedupeKey: `endorse:${userId}:${candidateId}:${Math.floor(now.getTime() / 60000)}`,
    });

    return {
      status: "active",
      endorsementCount: updatedCandidate?.endorsementCount ?? candidate.endorsementCount + 1,
      changed: true,
    };
  }

  return {
    status: "active",
    endorsementCount: candidate.endorsementCount,
    changed: false,
  };
}

export async function withdrawEndorsement(
  userId: string,
  candidateId: string
): Promise<EndorsementActionResult> {
  if (!isValidObjectId(userId) || !isValidObjectId(candidateId)) {
    throw new Error("INVALID_ID");
  }

  await connectToDatabase();

  const uId = new mongoose.Types.ObjectId(userId);
  const cId = new mongoose.Types.ObjectId(candidateId);

  const transitioned = await Endorsement.findOneAndUpdate(
    { userId: uId, candidateId: cId, status: "active" },
    {
      $set: {
        status: "withdrawn",
        withdrawnAt: new Date(),
      },
    },
    { new: true }
  );

  if (!transitioned) {
    const candidate = await Candidate.findById(cId).lean();
    return {
      status: "withdrawn",
      endorsementCount: candidate?.endorsementCount ?? 0,
      changed: false,
    };
  }

  const updatedCandidate = await Candidate.findOneAndUpdate(
    { _id: cId, endorsementCount: { $gt: 0 } },
    { $inc: { endorsementCount: -1 } },
    { new: true }
  );

  const finalCandidate = updatedCandidate ?? (await Candidate.findById(cId).lean());

  return {
    status: "withdrawn",
    endorsementCount: finalCandidate?.endorsementCount ?? 0,
    changed: true,
  };
}
