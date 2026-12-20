import { describe, expect, it } from "vitest";
import {
  candidateApplicationSchema,
  candidateProfileUpdateSchema,
  contactMessageSchema,
  shareEventSchema,
} from "@/lib/validation/schemas";

describe("Validation Schemas", () => {
  it("accepts a valid candidate enrolment application", () => {
    const result = candidateApplicationSchema.safeParse({
      applicantName: "Amina Bello",
      email: "amina.bello@example.ng",
      phone: "+2348012345678",
      partyName: "Labour Party",
      position: "Governor",
      state: "Kaduna",
      constituency: "Kaduna State",
      electionCycle: "2027 General Elections",
      website: "https://aminabello.ng",
      introduction:
        "Experienced public administrator committed to healthcare, schools, and local enterprise.",
      supportingDocuments: [
        {
          name: "INEC Form",
          url: "https://res.cloudinary.com/demo/image/upload/doc.pdf",
        },
      ],
      consent: true,
    });

    expect(result.success).toBe(true);
  });

  it("rejects applications without explicit consent or with unsafe javascript URLs", () => {
    const missingConsent = candidateApplicationSchema.safeParse({
      applicantName: "Amina Bello",
      email: "amina.bello@example.ng",
      phone: "+2348012345678",
      partyName: "Labour Party",
      position: "Governor",
      state: "Kaduna",
      constituency: "Kaduna State",
      electionCycle: "2027 General Elections",
      website: "javascript:alert(1)",
      introduction:
        "Experienced public administrator committed to healthcare, schools, and local enterprise.",
      consent: false,
    });

    expect(missingConsent.success).toBe(false);
    if (!missingConsent.success) {
      const flat = missingConsent.error.flatten().fieldErrors;
      expect(flat.consent).toBeDefined();
      expect(flat.website).toBeDefined();
    }
  });

  it("validates candidate profile editable fields and rejects unsafe social links", () => {
    const invalid = candidateProfileUpdateSchema.safeParse({
      bio: "This biography contains enough characters to pass length validation.",
      campaignStatement: "Transparent governance for every ward.",
      socialLinks: {
        x: "data:text/html,<script>alert(1)</script>",
      },
    });
    expect(invalid.success).toBe(false);

    const valid = candidateProfileUpdateSchema.safeParse({
      bio: "This biography contains enough characters to pass length validation.",
      campaignStatement: "Transparent governance for every ward.",
      socialLinks: {
        x: "https://x.com/example",
      },
    });
    expect(valid.success).toBe(true);
  });

  it("validates supported share channels and contact messages", () => {
    expect(
      shareEventSchema.safeParse({ destination: "whatsapp", referralCode: "AMIN42XY" })
        .success
    ).toBe(true);
    expect(
      shareEventSchema.safeParse({ destination: "unknown_app" }).success
    ).toBe(false);
    expect(
      contactMessageSchema.safeParse({
        name: "Tunde",
        email: "tunde@example.com",
        subject: "Enquiry",
        message: "Short",
      }).success
    ).toBe(false);
  });
});
