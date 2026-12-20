const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://campaignner.com";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:36px 16px;">
    <tr>
      <td align="center">
        <table width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background:#142B4A;padding:24px 32px;">
              <span style="color:#ffffff;font-weight:700;font-size:18px;letter-spacing:-0.01em;">Campaignner</span>
              <span style="display:block;color:#93c5fd;font-size:12px;margin-top:4px;">Endorse. Share. Recommend.</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="border-top:1px solid #e2e8f0;padding:20px 32px;background:#f8fafc;">
              <p style="margin:0;font-size:12px;color:#64748b;line-height:1.5;">
                Campaignner is an independent public political endorsement and peer-to-peer recommendation platform.
                Endorsements expressed on Campaignner do not constitute official ballots or electoral votes.
                <br />
                <a href="${APP_URL}/privacy" style="color:#1565C0;text-decoration:none;">Privacy Policy</a> ·
                <a href="${APP_URL}/terms" style="color:#1565C0;text-decoration:none;">Terms of Use</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function ctaButton(label: string, href: string): string {
  return `<p style="margin:24px 0 0;">
    <a href="${href}" style="display:inline-block;background:#1565C0;color:#ffffff;font-weight:600;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none;">
      ${escapeHtml(label)}
    </a>
  </p>`;
}

export function buildCitizenWelcomeEmail(name: string, referralCode: string) {
  const firstName = escapeHtml(name.split(" ")[0] || "Citizen");
  const code = escapeHtml(referralCode);
  return {
    subject: "Welcome to Campaignner — Your citizen account is ready",
    html: wrapEmailLayout(
      "Welcome to Campaignner",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Welcome, ${firstName}</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Your Campaignner account is active. You can now explore verified political candidates, declare voluntary public endorsements, and recommend candidates to your personal network.
       </p>
       <div style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0;">
         <p style="margin:0 0 4px;font-size:12px;color:#64748b;font-weight:600;">Your personal recommendation link</p>
         <p style="margin:0;font-size:14px;font-family:monospace;color:#142B4A;">${APP_URL}/r/${code}</p>
       </div>
       ${ctaButton("Explore Candidates", `${APP_URL}/candidates`)}`
    ),
  };
}

export function buildCandidateApplicationReceivedEmail(
  applicantName: string,
  reference: string,
  position: string,
  state: string
) {
  return {
    subject: `Candidate Enrolment Application Received (${reference})`,
    html: wrapEmailLayout(
      "Application Received",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Application Received</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Dear ${escapeHtml(applicantName)}, we have received your candidate enrolment application for <strong>${escapeHtml(position)}</strong> (${escapeHtml(state)}).
       </p>
       <div style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0;">
         <p style="margin:0 0 4px;font-size:12px;color:#64748b;font-weight:600;">Application Reference</p>
         <p style="margin:0;font-size:18px;font-family:monospace;font-weight:700;color:#142B4A;">${escapeHtml(reference)}</p>
       </div>
       <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
         Our verification team will review your submission and contact you via this email address. You can also check your application status online using your reference number.
       </p>
       ${ctaButton("Check Application Status", `${APP_URL}/candidate-enrolment?ref=${encodeURIComponent(reference)}`)}`
    ),
  };
}

export function buildAdminNewApplicationEmail(
  reference: string,
  applicantName: string,
  partyName: string,
  position: string,
  state: string
) {
  return {
    subject: `New Candidate Enrolment Application: ${applicantName} (${reference})`,
    html: wrapEmailLayout(
      "New Candidate Application",
      `<h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#142B4A;">New Candidate Enrolment Submitted</h1>
       <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
         A new candidate enrolment application requires administrative verification review.
       </p>
       <table width="100%" cellpadding="6" cellspacing="0" style="font-size:14px;color:#334155;border-collapse:collapse;">
         <tr><td style="font-weight:600;width:140px;">Reference:</td><td style="font-family:monospace;">${escapeHtml(reference)}</td></tr>
         <tr><td style="font-weight:600;">Applicant:</td><td>${escapeHtml(applicantName)}</td></tr>
         <tr><td style="font-weight:600;">Party:</td><td>${escapeHtml(partyName)}</td></tr>
         <tr><td style="font-weight:600;">Position:</td><td>${escapeHtml(position)}</td></tr>
         <tr><td style="font-weight:600;">State:</td><td>${escapeHtml(state)}</td></tr>
       </table>
       ${ctaButton("Review in Admin Dashboard", `${APP_URL}/admin/candidate-requests`)}`
    ),
  };
}

export function buildCandidateApplicationApprovedEmail(
  applicantName: string,
  reference: string,
  onboardingUrl: string
) {
  return {
    subject: `Your Campaignner Candidate Application (${reference}) is Approved`,
    html: wrapEmailLayout(
      "Candidate Application Approved",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Application Approved</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Dear ${escapeHtml(applicantName)}, your candidate enrolment application (<strong>${escapeHtml(reference)}</strong>) has been approved and verified by Campaignner administration.
       </p>
       <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
         Use your secure, single-use onboarding link below to sign in via Google, Facebook, or X and activate your Candidate Dashboard. This link expires in 72 hours.
       </p>
       ${ctaButton("Complete Candidate Onboarding", onboardingUrl)}`
    ),
  };
}

export function buildCandidateOnboardingInviteEmail(
  applicantName: string,
  candidateSlug: string,
  onboardingUrl: string
) {
  return {
    subject: "Complete your Campaignner Candidate Dashboard onboarding",
    html: wrapEmailLayout(
      "Candidate Onboarding Invitation",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Activate Your Candidate Profile</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Hello ${escapeHtml(applicantName)}, your verified public profile is live at <a href="${APP_URL}/candidates/${encodeURIComponent(candidateSlug)}" style="color:#1565C0;">${APP_URL}/candidates/${escapeHtml(candidateSlug)}</a>.
       </p>
       <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#475569;">
         Click below to link your Clerk account (using the same email address on your application) and manage your biography, manifesto, and campaign content.
       </p>
       ${ctaButton("Activate Candidate Access", onboardingUrl)}`
    ),
  };
}

export function buildCandidateApplicationRejectedEmail(
  applicantName: string,
  reference: string,
  notes?: string
) {
  return {
    subject: `Update on your Campaignner Application (${reference})`,
    html: wrapEmailLayout(
      "Application Decision",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Application Not Approved</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Dear ${escapeHtml(applicantName)}, after reviewing application <strong>${escapeHtml(reference)}</strong>, we are unable to approve the candidate profile at this time.
       </p>
       ${
         notes
           ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin:16px 0;font-size:14px;color:#334155;"><strong>Reviewer Note:</strong> ${escapeHtml(notes)}</div>`
           : ""
       }
       <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
         If you believe this decision requires reconsideration, please contact our administration team.
       </p>`
    ),
  };
}

export function buildAdditionalInfoRequestedEmail(
  applicantName: string,
  reference: string,
  notes: string
) {
  return {
    subject: `Additional Information Requested for Application (${reference})`,
    html: wrapEmailLayout(
      "Additional Information Requested",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Additional Information Needed</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Dear ${escapeHtml(applicantName)}, our verification team needs additional details to complete the review of application <strong>${escapeHtml(reference)}</strong>.
       </p>
       <div style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:16px 0;font-size:14px;color:#0f172a;">
         ${escapeHtml(notes)}
       </div>
       <p style="margin:0;font-size:14px;line-height:1.6;color:#475569;">
         Please reply to this email or contact our administration office referencing <strong>${escapeHtml(reference)}</strong>.
       </p>`
    ),
  };
}

export function buildCandidateProfileApprovedEmail(
  applicantName: string,
  candidateSlug: string
) {
  return {
    subject: "Your Campaignner Candidate Dashboard is now active",
    html: wrapEmailLayout(
      "Candidate Dashboard Active",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Candidate Onboarding Complete</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Welcome, ${escapeHtml(applicantName)}. Your account is now linked to your verified Campaignner candidate profile.
       </p>
       ${ctaButton("Open Candidate Dashboard", `${APP_URL}/candidate/dashboard`)}
       <p style="margin:16px 0 0;font-size:13px;color:#64748b;">
         Public profile: <a href="${APP_URL}/candidates/${encodeURIComponent(candidateSlug)}" style="color:#1565C0;">${APP_URL}/candidates/${escapeHtml(candidateSlug)}</a>
       </p>`
    ),
  };
}

export function buildCandidateStatusOrVerificationEmail(
  candidateName: string,
  status: string,
  verification: string
) {
  return {
    subject: "Campaignner Candidate Verification or Status Update",
    html: wrapEmailLayout(
      "Candidate Status Update",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Candidate Record Updated</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         The administrative status for <strong>${escapeHtml(candidateName)}</strong> has been updated:
       </p>
       <p style="margin:0 0 8px;font-size:14px;"><strong>Profile Status:</strong> ${escapeHtml(status)}</p>
       <p style="margin:0 0 16px;font-size:14px;"><strong>Verification Status:</strong> ${escapeHtml(verification)}</p>
       ${ctaButton("View Candidate Dashboard", `${APP_URL}/candidate/dashboard`)}`
    ),
  };
}

export function buildEndorsementConfirmationEmail(
  citizenName: string,
  candidateName: string,
  candidateSlug: string
) {
  return {
    subject: `Endorsement Recorded: ${candidateName}`,
    html: wrapEmailLayout(
      "Endorsement Recorded",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Public Endorsement Recorded</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Hello ${escapeHtml(citizenName)}, your voluntary public endorsement for <strong>${escapeHtml(candidateName)}</strong> has been recorded.
       </p>
       <p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#64748b;">
         Note: An endorsement is an expression of public support on Campaignner and does not represent an official ballot or vote. You may withdraw your endorsement at any time from your Citizen Dashboard.
       </p>
       ${ctaButton("View My Endorsements", `${APP_URL}/dashboard/endorsements`)}
       <p style="margin:12px 0 0;font-size:13px;">
         <a href="${APP_URL}/candidates/${encodeURIComponent(candidateSlug)}" style="color:#1565C0;">Return to ${escapeHtml(candidateName)}'s profile</a>
       </p>`
    ),
  };
}

export function buildAccountSecurityNotificationEmail(
  userName: string,
  eventDescription: string
) {
  return {
    subject: "Campaignner Account Security Notice",
    html: wrapEmailLayout(
      "Security Notification",
      `<h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#142B4A;">Account Security Update</h1>
       <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
         Hello ${escapeHtml(userName)}, this notice confirms an account security or status event:
       </p>
       <div style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin:16px 0;font-size:14px;color:#0f172a;">
         ${escapeHtml(eventDescription)}
       </div>
       <p style="margin:0;font-size:13px;color:#64748b;">
         If you did not initiate this request, contact Campaignner support immediately.
       </p>`
    ),
  };
}
