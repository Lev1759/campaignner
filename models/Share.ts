import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ShareDestination, ShareType } from "@/types";

export interface IShare extends Document {
  userId?: mongoose.Types.ObjectId | null;
  candidateId: mongoose.Types.ObjectId;
  contentId?: mongoose.Types.ObjectId | null;
  destination: ShareDestination;
  shareType: ShareType;
  referralCode?: string | null;
  createdAt: Date;
}

const ShareSchema = new Schema<IShare>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    contentId: {
      type: Schema.Types.ObjectId,
      ref: "CampaignContent",
      default: null,
    },
    destination: {
      type: String,
      enum: ["native", "whatsapp", "facebook", "x", "telegram", "copy_link"],
      required: true,
    },
    shareType: {
      type: String,
      enum: ["candidate_profile", "campaign_content"],
      required: true,
    },
    referralCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "shares",
  }
);

ShareSchema.index({ userId: 1, createdAt: -1 });
ShareSchema.index({ candidateId: 1, createdAt: -1 });
ShareSchema.index({ destination: 1 });
ShareSchema.index({ createdAt: -1 });

export const Share: Model<IShare> =
  mongoose.models.Share || mongoose.model<IShare>("Share", ShareSchema);
