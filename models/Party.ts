import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { PartyStatus } from "@/types";

export interface IParty extends Document {
  name: string;
  abbreviation: string;
  logo?: string;
  logoPublicId?: string;
  description?: string;
  status: PartyStatus;
  createdAt: Date;
  updatedAt: Date;
}

const PartySchema = new Schema<IParty>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    abbreviation: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 20,
    },
    logo: {
      type: String,
      trim: true,
    },
    logoPublicId: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "parties",
  }
);

PartySchema.index({ status: 1, name: 1 });

export const Party: Model<IParty> =
  mongoose.models.Party || mongoose.model<IParty>("Party", PartySchema);
