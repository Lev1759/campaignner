import { z } from "zod";
import {
  isSafeHttpUrl,
  isSafeImageRef,
  normalizeOptionalHttpUrl,
} from "@/lib/utils/url";

const optionalSafeUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .or(z.literal(""))
  .refine(
    (val) => {
      if (!val || !val.trim()) return true;
      return isSafeHttpUrl(normalizeOptionalHttpUrl(val));
    },
    {
      message: "Enter a valid website URL (e.g. https://example.com)",
    }
  );

const optionalSafeImageUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .or(z.literal(""))
  .refine((val) => !val || isSafeImageRef(val), {
    message: "Must be a valid http(s):// URL or local /images/ path",
  });

export const candidateApplicationSchema = z.object({
  applicantName: z.string().trim().min(2, "Full name is required").max(150),
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(7, "Valid phone number is required")
    .max(30),
  partyName: z.string().trim().min(1, "Political party is required").max(150),
  partyId: z.string().trim().optional(),
  position: z.string().trim().min(2, "Political position is required").max(120),
  state: z.string().trim().min(2, "State is required").max(80),
  constituency: z.string().trim().min(2, "Constituency is required").max(150),
  electionCycle: z.string().trim().min(2, "Election cycle is required").max(100),
  website: optionalSafeUrl,
  introduction: z
    .string()
    .trim()
    .min(30, "Please provide a brief candidate introduction (at least 30 characters)")
    .max(3000),
  additionalInformation: z.string().trim().max(3000).optional().or(z.literal("")),
  supportingDocuments: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        url: z
          .string()
          .trim()
          .refine((val) => isSafeHttpUrl(val), "Invalid document URL"),
        publicId: z.string().trim().max(300).optional(),
        resourceType: z.string().trim().max(50).optional(),
      })
    )
    .max(5)
    .optional()
    .default([]),
  consent: z.literal(true, {
    message: "You must consent to application processing and verification review",
  }),
});

export const candidateProfileUpdateSchema = z.object({
  bio: z.string().trim().min(20, "Biography must be at least 20 characters").max(5000),
  campaignStatement: z
    .string()
    .trim()
    .min(10, "Campaign statement must be at least 10 characters")
    .max(1500),
  image: optionalSafeUrl,
  imagePublicId: z.string().trim().max(300).optional(),
  manifesto: z.string().trim().max(25000).optional().or(z.literal("")),
  website: optionalSafeUrl,
  contactEmail: z
    .string()
    .trim()
    .email("Valid contact email required")
    .toLowerCase()
    .optional()
    .or(z.literal("")),
  socialLinks: z
    .object({
      x: optionalSafeUrl,
      facebook: optionalSafeUrl,
      instagram: optionalSafeUrl,
      linkedin: optionalSafeUrl,
    })
    .optional(),
});

export const campaignContentCreateSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  caption: z.string().trim().max(3000).optional().or(z.literal("")),
  contentType: z.enum([
    "poster",
    "photo",
    "video",
    "statement",
    "manifesto",
    "announcement",
  ]),
  mediaUrl: optionalSafeUrl,
  mediaPublicId: z.string().trim().max(300).optional(),
  thumbnailUrl: optionalSafeUrl,
  altText: z.string().trim().max(300).optional().or(z.literal("")),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const campaignContentUpdateSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  caption: z.string().trim().max(3000).optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
  altText: z.string().trim().max(300).optional(),
});

export const shareEventSchema = z.object({
  destination: z.enum([
    "native",
    "whatsapp",
    "facebook",
    "x",
    "telegram",
    "copy_link",
  ]),
  referralCode: z.string().trim().max(32).optional(),
});

export const referralTrackSchema = z.object({
  referralCode: z.string().trim().min(3).max(32),
  candidateId: z.string().trim().optional(),
  destination: z.string().trim().max(300).default("/"),
});

export const userProfileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  allowAnonymousAnalytics: z.boolean().optional(),
});

export const adminReviewApplicationSchema = z.object({
  action: z.enum([
    "under_review",
    "additional_information_required",
    "approve",
    "reject",
    "archive",
  ]),
  adminNotes: z.string().trim().max(4000).optional(),
});

export const adminCandidateCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(150),
  partyId: z.string().trim().min(1),
  position: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(80),
  constituency: z.string().trim().min(2).max(150),
  electionCycle: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(5000).optional().default(""),
  campaignStatement: z.string().trim().max(1500).optional().default(""),
  manifesto: z.string().trim().max(25000).optional().default(""),
  image: optionalSafeUrl,
  website: optionalSafeUrl,
  status: z.enum(["pending", "approved", "suspended", "archived"]).default("approved"),
  verification: z.enum(["unverified", "verified", "revoked"]).default("verified"),
  featured: z.boolean().default(false),
});

export const adminCandidateActionSchema = z.object({
  status: z.enum(["pending", "approved", "suspended", "archived"]).optional(),
  verification: z.enum(["unverified", "verified", "revoked"]).optional(),
  featured: z.boolean().optional(),
  publishingSuspended: z.boolean().optional(),
  fullName: z.string().trim().min(2).max(150).optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  image: optionalSafeImageUrl,
  imagePublicId: z.string().trim().max(300).optional().or(z.literal("")),
  bio: z.string().trim().max(5000).optional(),
  campaignStatement: z.string().trim().max(1500).optional(),
  manifesto: z.string().trim().max(25000).optional(),
  position: z.string().trim().min(2).max(120).optional(),
  state: z.string().trim().min(2).max(80).optional(),
  constituency: z.string().trim().min(2).max(150).optional(),
  electionCycle: z.string().trim().min(2).max(100).optional(),
  partyId: z.string().trim().optional(),
  website: optionalSafeUrl,
  contactEmail: z
    .string()
    .trim()
    .email("Valid contact email required")
    .toLowerCase()
    .optional()
    .or(z.literal("")),
  socialLinks: z
    .object({
      x: optionalSafeUrl,
      facebook: optionalSafeUrl,
      instagram: optionalSafeUrl,
      linkedin: optionalSafeUrl,
    })
    .optional(),
  serialNumber: z.number().int().min(1).max(10000).nullable().optional(),
  age: z.number().int().min(18).max(120).nullable().optional(),
  gender: z.string().trim().max(20).optional().or(z.literal("")),
  pwd: z.string().trim().max(50).optional().or(z.literal("")),
  qualifications: z.string().trim().max(500).optional().or(z.literal("")),
  runningMate: z.string().trim().max(150).optional().or(z.literal("")),
  runningMateAge: z.number().int().min(18).max(120).nullable().optional(),
  runningMateGender: z.string().trim().max(20).optional().or(z.literal("")),
  runningMatePwd: z.string().trim().max(50).optional().or(z.literal("")),
  runningMateQualifications: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal("")),
  remarks: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminPartySchema = z.object({
  name: z.string().trim().min(2).max(150),
  abbreviation: z.string().trim().min(1).max(20).toUpperCase(),
  logo: optionalSafeImageUrl,
  logoPublicId: z.string().trim().max(300).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const adminUserActionSchema = z.object({
  status: z.enum(["active", "suspended", "restricted"]),
  restrictionReason: z.string().trim().max(500).optional(),
});

export const adminSettingsSchema = z.object({
  platformName: z.string().trim().min(2).max(100),
  officialContactEmail: z.string().trim().email().toLowerCase(),
  candidateEnrolmentEmail: z.string().trim().email().toLowerCase(),
  supportEmail: z.string().trim().email().toLowerCase(),
  referralAttributionWindowDays: z.number().int().min(1).max(90),
  requireVerificationForPublicDirectory: z.boolean(),
  homepageAnnouncement: z.string().trim().max(500).optional().default(""),
  whyVerificationMatters: z.string().trim().max(1000),
  electionCycles: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(120),
        year: z.number().int().min(2020).max(2100),
        isActive: z.boolean(),
      })
    )
    .min(1),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  subject: z.string().trim().min(3, "Subject is required").max(150),
  message: z.string().trim().min(15, "Message must be at least 15 characters").max(3000),
});
