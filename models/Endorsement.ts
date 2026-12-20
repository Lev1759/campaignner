import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { EndorsementStatus } from "@/types";

export interface IEndorsement extends Document {
  userId: mongoose.Types.ObjectId;
  candidateId: mongoose.Types.ObjectId;
  status: EndorsementStatus;
  endorsedAt: Date;
  withdrawnAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const EndorsementSchema = new Schema<IEndorsement>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "withdrawn"],
      default: "active",
      required: true,
    },
    endorsedAt: {
      type: Date,
      default: () => new Date(),
      required: true,
    },
    withdrawnAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "endorsements",
  }
);

EndorsementSchema.index({ userId: 1, candidateId: 1 }, { unique: true });
EndorsementSchema.index({ candidateId: 1, status: 1 });
EndorsementSchema.index({ userId: 1, status: 1 });
EndorsementSchema.index({ endorsedAt: -1 });

export const Endorsement: Model<IEndorsement> =
  mongoose.models.Endorsement ||
  mongoose.model<IEndorsement>("Endorsement", EndorsementSchema);
