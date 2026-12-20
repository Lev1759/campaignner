import mongoose, { Schema, type Document, type Model } from "mongoose";
import type {
  CandidateStatus,
  SocialLinks,
  VerificationStatus,
} from "@/types";

export interface ICandidate extends Document {
  fullName: string;
  slug: string;
  image?: string;
  imagePublicId?: string;
  bio: string;
  campaignStatement: string;
  partyId: mongoose.Types.ObjectId;
  position: string;
  state: string;
  constituency: string;
  electionCycle: string;
  manifesto: string;
  website?: string;
  contactEmail?: string;
  socialLinks: SocialLinks;
  status: CandidateStatus;
  verification: VerificationStatus;
  featured: boolean;
  publishingSuspended: boolean;
  applicationId?: mongoose.Types.ObjectId | null;
  ownerUserId?: mongoose.Types.ObjectId | null;
  campaignManagers: mongoose.Types.ObjectId[];
  endorsementCount: number;
  shareCount: number;
  serialNumber?: number;
  age?: number;
  gender?: string;
  pwd?: string;
  qualifications?: string;
  runningMate?: string;
  runningMateAge?: number;
  runningMateGender?: string;
  runningMatePwd?: string;
  runningMateQualifications?: string;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CandidateSchema = new Schema<ICandidate>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    image: {
      type: String,
      trim: true,
    },
    imagePublicId: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: 5000,
    },
    campaignStatement: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1500,
    },
    partyId: {
      type: Schema.Types.ObjectId,
      ref: "Party",
      required: true,
    },
    position: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    constituency: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    electionCycle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    manifesto: {
      type: String,
      default: "",
      trim: true,
      maxlength: 25000,
    },
    website: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },
    socialLinks: {
      x: { type: String, trim: true, maxlength: 300 },
      facebook: { type: String, trim: true, maxlength: 300 },
      instagram: { type: String, trim: true, maxlength: 300 },
      linkedin: { type: String, trim: true, maxlength: 300 },
    },
    status: {
      type: String,
      enum: ["pending", "approved", "suspended", "archived"],
      default: "pending",
      required: true,
    },
    verification: {
      type: String,
      enum: ["unverified", "verified", "revoked"],
      default: "unverified",
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    publishingSuspended: {
      type: Boolean,
      default: false,
    },
    applicationId: {
      type: Schema.Types.ObjectId,
      ref: "CandidateApplication",
      default: null,
    },
    ownerUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    campaignManagers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    endorsementCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    shareCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    serialNumber: {
      type: Number,
      min: 1,
    },
    age: {
      type: Number,
      min: 18,
      max: 120,
    },
    gender: {
      type: String,
      trim: true,
      maxlength: 20,
    },
    pwd: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    qualifications: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    runningMate: {
      type: String,
      trim: true,
      maxlength: 150,
    },
    runningMateAge: {
      type: Number,
      min: 18,
      max: 120,
    },
    runningMateGender: {
      type: String,
      trim: true,
      maxlength: 20,
    },
    runningMatePwd: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    runningMateQualifications: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: 300,
    },
  },
  {
    timestamps: true,
    collection: "candidates",
  }
);

CandidateSchema.index({ partyId: 1 });
CandidateSchema.index({ state: 1 });
CandidateSchema.index({ position: 1 });
CandidateSchema.index({ electionCycle: 1 });
CandidateSchema.index({ status: 1, verification: 1 });
CandidateSchema.index({ featured: 1, status: 1 });
CandidateSchema.index({ ownerUserId: 1 });
CandidateSchema.index({ fullName: 1 });

export const Candidate: Model<ICandidate> =
  mongoose.models.Candidate ||
  mongoose.model<ICandidate>("Candidate", CandidateSchema);
