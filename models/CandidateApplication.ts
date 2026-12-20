import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ApplicationStatus, SupportingDocument } from "@/types";

export interface ICandidateApplication extends Document {
  reference: string;
  applicantName: string;
  email: string;
  phone: string;
  partyId?: mongoose.Types.ObjectId | null;
  partyName: string;
  position: string;
  state: string;
  constituency: string;
  electionCycle: string;
  website?: string;
  introduction: string;
  additionalInformation?: string;
  supportingDocuments: SupportingDocument[];
  consent: boolean;
  status: ApplicationStatus;
  adminNotes?: string;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  candidateId?: mongoose.Types.ObjectId | null;
  invitationTokenHash?: string | null;
  invitationExpiresAt?: Date | null;
  invitationUsedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const SupportingDocumentSchema = new Schema<SupportingDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    url: { type: String, required: true, trim: true, maxlength: 1000 },
    publicId: { type: String, trim: true, maxlength: 300 },
    resourceType: { type: String, trim: true, maxlength: 50 },
  },
  { _id: false }
);

const CandidateApplicationSchema = new Schema<ICandidateApplication>(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    applicantName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
    },
    partyId: {
      type: Schema.Types.ObjectId,
      ref: "Party",
      default: null,
    },
    partyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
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
    website: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    introduction: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    additionalInformation: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    supportingDocuments: {
      type: [SupportingDocumentSchema],
      default: [],
    },
    consent: {
      type: Boolean,
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "under_review",
        "additional_information_required",
        "approved",
        "rejected",
        "archived",
      ],
      default: "pending",
      required: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: 4000,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      default: null,
    },
    invitationTokenHash: {
      type: String,
      default: null,
    },
    invitationExpiresAt: {
      type: Date,
      default: null,
    },
    invitationUsedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "candidateApplications",
  }
);

CandidateApplicationSchema.index({ email: 1, status: 1 });
CandidateApplicationSchema.index({ status: 1, createdAt: -1 });
CandidateApplicationSchema.index({ invitationTokenHash: 1 });

export const CandidateApplication: Model<ICandidateApplication> =
  mongoose.models.CandidateApplication ||
  mongoose.model<ICandidateApplication>(
    "CandidateApplication",
    CandidateApplicationSchema
  );
