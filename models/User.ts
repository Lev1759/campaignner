import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { AuthProvider, UserRole, UserStatus } from "@/types";

export interface IUser extends Document {
  clerkUserId: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  restrictionReason?: string;
  referralCode: string;
  referredBy?: mongoose.Types.ObjectId | null;
  provider: AuthProvider;
  consent: {
    termsAccepted: boolean;
    privacyAccepted: boolean;
    acceptedAt: Date;
  };
  privacyPreferences: {
    allowAnonymousAnalytics: boolean;
  };
  deletionRequestedAt?: Date | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    clerkUserId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    avatar: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ["citizen", "candidate", "admin"],
      default: "citizen",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended", "restricted"],
      default: "active",
      required: true,
    },
    restrictionReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    referralCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    referredBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    provider: {
      type: String,
      enum: ["google", "facebook", "x"],
      default: "google",
      required: true,
    },
    consent: {
      termsAccepted: { type: Boolean, default: true },
      privacyAccepted: { type: Boolean, default: true },
      acceptedAt: { type: Date, default: () => new Date() },
    },
    privacyPreferences: {
      allowAnonymousAnalytics: { type: Boolean, default: true },
    },
    deletionRequestedAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ createdAt: -1 });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
