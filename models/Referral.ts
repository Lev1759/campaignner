import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ReferralRegistrationStatus } from "@/types";

export interface IReferral extends Document {
  referrerId: mongoose.Types.ObjectId;
  referredUserId?: mongoose.Types.ObjectId | null;
  referralCode: string;
  candidateId?: mongoose.Types.ObjectId | null;
  destination: string;
  anonymousSessionId: string;
  visitCount: number;
  registrationStatus: ReferralRegistrationStatus;
  firstVisitAt: Date;
  lastVisitAt: Date;
  convertedAt?: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReferralSchema = new Schema<IReferral>(
  {
    referrerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    referredUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    referralCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      default: null,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    anonymousSessionId: {
      type: String,
      required: true,
      trim: true,
    },
    visitCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    registrationStatus: {
      type: String,
      enum: ["visited", "registered", "expired"],
      default: "visited",
      required: true,
    },
    firstVisitAt: {
      type: Date,
      default: () => new Date(),
      required: true,
    },
    lastVisitAt: {
      type: Date,
      default: () => new Date(),
      required: true,
    },
    convertedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "referrals",
  }
);

ReferralSchema.index({ referralCode: 1, anonymousSessionId: 1 }, { unique: true });
ReferralSchema.index({ referrerId: 1, firstVisitAt: -1 });
ReferralSchema.index({ candidateId: 1, registrationStatus: 1 });
ReferralSchema.index({ referredUserId: 1 }, { sparse: true });
ReferralSchema.index({ expiresAt: 1 });

export const Referral: Model<IReferral> =
  mongoose.models.Referral ||
  mongoose.model<IReferral>("Referral", ReferralSchema);
