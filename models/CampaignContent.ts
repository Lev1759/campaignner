import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ContentStatus, ContentType } from "@/types";

export interface ICampaignContent extends Document {
  candidateId: mongoose.Types.ObjectId;
  title: string;
  caption?: string;
  contentType: ContentType;
  mediaUrl?: string;
  mediaPublicId?: string;
  thumbnailUrl?: string;
  altText?: string;
  status: ContentStatus;
  shareCount: number;
  createdBy: mongoose.Types.ObjectId;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignContentSchema = new Schema<ICampaignContent>(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    contentType: {
      type: String,
      enum: ["poster", "photo", "video", "statement", "manifesto", "announcement"],
      required: true,
    },
    mediaUrl: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    mediaPublicId: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    altText: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      required: true,
    },
    shareCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "campaignContents",
  }
);

CampaignContentSchema.index({ candidateId: 1, status: 1, publishedAt: -1 });
CampaignContentSchema.index({ status: 1, createdAt: -1 });

export const CampaignContent: Model<ICampaignContent> =
  mongoose.models.CampaignContent ||
  mongoose.model<ICampaignContent>("CampaignContent", CampaignContentSchema);
