import mongoose, { Schema, type Document, type Model } from "mongoose";
import { DEFAULT_ELECTION_CYCLES } from "@/constants/nigeria";

export interface IElectionCycleConfig {
  name: string;
  year: number;
  isActive: boolean;
}

export interface IPlatformSettings extends Document {
  key: string;
  platformName: string;
  officialContactEmail: string;
  candidateEnrolmentEmail: string;
  supportEmail: string;
  referralAttributionWindowDays: number;
  requireVerificationForPublicDirectory: boolean;
  electionCycles: IElectionCycleConfig[];
  homepageAnnouncement: string;
  whyVerificationMatters: string;
  updatedBy?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const ElectionCycleSchema = new Schema<IElectionCycleConfig>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    year: { type: Number, required: true, min: 2020, max: 2100 },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const PlatformSettingsSchema = new Schema<IPlatformSettings>(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
      required: true,
    },
    platformName: {
      type: String,
      default: "Campaignner",
      trim: true,
      maxlength: 100,
    },
    officialContactEmail: {
      type: String,
      default: "admin@campaignner.com",
      trim: true,
      lowercase: true,
    },
    candidateEnrolmentEmail: {
      type: String,
      default: "admin@campaignner.com",
      trim: true,
      lowercase: true,
    },
    supportEmail: {
      type: String,
      default: "support@campaignner.com",
      trim: true,
      lowercase: true,
    },
    referralAttributionWindowDays: {
      type: Number,
      default: 30,
      min: 1,
      max: 90,
    },
    requireVerificationForPublicDirectory: {
      type: Boolean,
      default: false,
    },
    electionCycles: {
      type: [ElectionCycleSchema],
      default: () => [...DEFAULT_ELECTION_CYCLES],
    },
    homepageAnnouncement: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },
    whyVerificationMatters: {
      type: String,
      default:
        "Every verified candidate on Campaignner undergoes administrative identity and candidacy review so citizens can rely on accurate political office, party, and constituency records.",
      trim: true,
      maxlength: 1000,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "platformSettings",
  }
);

export const PlatformSettings: Model<IPlatformSettings> =
  mongoose.models.PlatformSettings ||
  mongoose.model<IPlatformSettings>("PlatformSettings", PlatformSettingsSchema);
