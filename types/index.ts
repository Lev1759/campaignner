export type UserRole = "citizen" | "candidate" | "admin";
export type UserStatus = "active" | "suspended" | "restricted";
export type AuthProvider = "google" | "facebook" | "x";

export type CandidateStatus = "pending" | "approved" | "suspended" | "archived";
export type VerificationStatus = "unverified" | "verified" | "revoked";

export type ApplicationStatus =
  | "pending"
  | "under_review"
  | "additional_information_required"
  | "approved"
  | "rejected"
  | "archived";

export type EndorsementStatus = "active" | "withdrawn";
export type ShareDestination =
  | "native"
  | "whatsapp"
  | "facebook"
  | "x"
  | "telegram"
  | "copy_link";
export type ShareType = "candidate_profile" | "campaign_content";

export type ContentType =
  | "poster"
  | "photo"
  | "video"
  | "statement"
  | "manifesto"
  | "announcement";
export type ContentStatus = "draft" | "published" | "archived";
export type ReferralRegistrationStatus = "visited" | "registered" | "expired";
export type PartyStatus = "active" | "inactive";

export interface SocialLinks {
  x?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
}

export interface SupportingDocument {
  name: string;
  url: string;
  publicId?: string;
  resourceType?: string;
}

export interface PublicPartyDTO {
  id: string;
  name: string;
  abbreviation: string;
  logo?: string;
  description?: string;
  status: PartyStatus;
}

export interface PublicCandidateDTO {
  id: string;
  fullName: string;
  slug: string;
  image?: string;
  bio: string;
  campaignStatement: string;
  party: PublicPartyDTO | null;
  position: string;
  state: string;
  constituency: string;
  electionCycle: string;
  manifesto: string;
  website?: string;
  socialLinks?: SocialLinks;
  status: CandidateStatus;
  verification: VerificationStatus;
  featured: boolean;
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
  createdAt: string;
  updatedAt: string;
}

export interface PublicCampaignContentDTO {
  id: string;
  candidateId: string;
  title: string;
  caption?: string;
  contentType: ContentType;
  mediaUrl?: string;
  thumbnailUrl?: string;
  altText?: string;
  status: ContentStatus;
  publishedAt?: string;
  createdAt: string;
}

export interface PlatformStatsDTO {
  totalCandidates: number;
  verifiedCandidates: number;
  totalEndorsements: number;
  totalShares: number;
  totalRecommendations: number;
  totalCitizens: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string[]>;
}
