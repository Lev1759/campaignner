import mongoose, { Schema, type Document, type Model } from "mongoose";

export type TrafficDeviceType = "desktop" | "mobile" | "tablet";

export interface ITrafficEvent extends Document {
  path: string;
  sessionId: string;
  candidateSlug?: string | null;
  referrerHost: string;
  deviceType: TrafficDeviceType;
  browser: string;
  country?: string | null;
  createdAt: Date;
}

const TrafficEventSchema = new Schema<ITrafficEvent>(
  {
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    candidateSlug: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 180,
      default: null,
    },
    referrerHost: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 160,
      default: "direct",
    },
    deviceType: {
      type: String,
      enum: ["desktop", "mobile", "tablet"],
      default: "desktop",
      required: true,
    },
    browser: {
      type: String,
      enum: ["Chrome", "Safari", "Firefox", "Edge", "Opera", "Other"],
      default: "Other",
      required: true,
    },
    country: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 4,
      default: null,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "trafficEvents",
  }
);

TrafficEventSchema.index({ createdAt: -1 });
TrafficEventSchema.index({ path: 1, createdAt: -1 });
TrafficEventSchema.index({ sessionId: 1, createdAt: -1 });
TrafficEventSchema.index({ referrerHost: 1, createdAt: -1 });
TrafficEventSchema.index({ candidateSlug: 1, createdAt: -1 }, { sparse: true });
TrafficEventSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 180 * 24 * 60 * 60 }
);

export const TrafficEvent: Model<ITrafficEvent> =
  mongoose.models.TrafficEvent ||
  mongoose.model<ITrafficEvent>("TrafficEvent", TrafficEventSchema);
