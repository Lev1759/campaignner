# CAMPAIGNNER
## Master MVP Product Specification & AI Coding Agent Development Prompt

**Product:** Campaignner  
**Product Category:** Public Political Endorsement, Sharing & Peer-to-Peer Recommendation Platform  
**Initial Market:** Nigeria  
**Tagline:** Endorse. Share. Recommend.  
**Development Target:** Production-ready MVP  
**Application Type:** Responsive Web Application + Progressive Web App (PWA)

---

# PART 1: INSTRUCTIONS TO THE AI CODING AGENT

You are acting as a senior full-stack software architect, product engineer, UI/UX designer, database architect, cybersecurity engineer, and QA engineer.

Your task is to design and develop **Campaignner**, a modern, secure, scalable, and production-oriented political public endorsement and peer-to-peer recommendation platform.

You must implement the complete application based on this specification.

### Mandatory development instructions

1. Start by understanding the entire product specification before writing code.
2. Design a clear system architecture and implementation roadmap.
3. Build the application using the specified technology stack.
4. Use modular, reusable, maintainable, and strongly typed code.
5. Use Next.js App Router. Do not use the Pages Router.
6. Use MongoDB as the authoritative application database.
7. Implement real authentication, database operations, API endpoints, authorization, and transactional email functionality.
8. Never substitute critical functionality with static data, mock APIs, hardcoded metrics, or decorative buttons.
9. Every visible interactive control must perform its intended action.
10. Implement proper loading, empty, success, validation, and error states.
11. Use server-side authorization for every protected operation.
12. Follow security, privacy, accessibility, and performance best practices.
13. Write tests for critical user journeys and business logic.
14. Document environment variables, installation, deployment, and administration.
15. Do not silently omit features. If a requirement cannot be implemented, explain the limitation and provide a practical implementation alternative.

### Development workflow

Work in clearly defined phases. Before proceeding to the next phase:

- Confirm the previous phase is implemented.
- Check for TypeScript and build errors.
- Verify database integration.
- Test the relevant user journeys.
- Review security and authorization.
- Update the project documentation.

Do not generate the entire application as one unstructured code dump. Build it systematically, file by file, with a coherent architecture.

---

# PART 2: PRODUCT OVERVIEW

## 2.1 What is Campaignner?

Campaignner is a public political endorsement, sharing, and peer-to-peer recommendation platform that enables citizens to discover political candidates, publicly declare support for candidates they believe in, and recommend those candidates through their personal networks.

The platform is designed to help candidates and political parties extend their reach beyond conventional campaign channels such as television, radio, rallies, town halls, roadshows, and traditional political advertising.

Campaignner creates a structured digital mechanism through which citizens can voluntarily express political support and introduce candidates to other people.

### Core product proposition

**One candidate. Multiple citizen endorsements. Wider personal recommendations. Measurable campaign reach.**

Campaignner is not a general-purpose social network, political discussion forum, or debate application.

It is built around three specific citizen actions:

1. **Endorse:** Publicly declare voluntary support for a political candidate.
2. **Share:** Distribute candidate profiles and campaign materials through external communication channels.
3. **Recommend:** Personally introduce a candidate to others using a unique referral link.

These actions must remain distinct.

- An endorsement is an expression of public support, not an actual vote or guaranteed voting intention.
- A share initiation does not prove that content was delivered, viewed, or read.
- A recommendation does not automatically endorse a candidate.
- A person receiving a recommendation must independently decide whether to support or endorse the candidate.

## 2.2 Product objectives

Campaignner must:

- Make political candidate discovery easier.
- Give citizens a simple way to express voluntary public support.
- Enable candidates to extend campaign visibility through citizens' personal networks.
- Provide measurable endorsement, sharing, and recommendation analytics.
- Give candidates an official and structured digital presence.
- Provide an administrative system for candidate verification and platform governance.
- Encourage authentic peer-to-peer political recommendations without financial incentives.
- Maintain transparency, security, and privacy.

## 2.3 What Campaignner must NOT become

Strictly exclude the following:

- Comments and replies.
- Discussion forums.
- Debate threads.
- Direct messaging or chat.
- Likes and reactions.
- Community groups.
- Social networking feeds.
- Automated endorsements.
- Purchased or paid endorsements.
- Financial rewards for endorsements.
- Popularity contests.
- Political preference profiling for unrelated commercial purposes.

Do not introduce these features during development unless explicitly authorized in a future product revision.

---

# PART 3: TECHNOLOGY STACK

Use the following technology stack consistently.

| Layer | Required technology |
|---|---|
| Framework | Next.js 15+ App Router |
| Language | TypeScript with strict mode |
| Styling | Tailwind CSS |
| UI components | Shadcn/ui |
| Icons | Lucide React |
| Animation | Framer Motion |
| Authentication | Clerk |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Forms | React Hook Form |
| Validation | Zod |
| Notifications | Sonner |
| Email | Resend |
| Media management | Cloudinary |
| Charts | Recharts |
| State management | Zustand or TanStack Query where justified |
| Hosting | Vercel |
| PWA | Web App Manifest + Service Worker |

### Architecture requirements

Use a modular monolithic architecture.

Recommended principles:

- Server Components by default.
- Client Components only when interactivity requires them.
- Server Actions or protected API routes for mutations.
- Centralized MongoDB connection management.
- Reusable service and repository layers.
- Centralized authentication and authorization utilities.
- Shared Zod validation schemas.
- Reusable UI components.
- Secure environment-variable management.
- Consistent API response formats.
- Structured server-side logging.

Do not introduce microservices for the MVP.

---

# PART 4: BRAND IDENTITY AND DESIGN SYSTEM

## 4.1 Brand positioning

Campaignner should communicate trust, political transparency, citizen participation, credibility, and simplicity.

The design should feel like a professional civic technology platform rather than a conventional social media application.

### Brand colours

- Primary blue: `#1565C0`
- Navy: `#142B4A`
- White: `#FFFFFF`
- Neutral backgrounds: Light grey and off-white.
- Accent: Light blue.

### Typography

Use Inter.

### Design principles

- Minimalist and professional.
- Clean layouts.
- Strong visual hierarchy.
- Mobile-first responsiveness.
- Accessible contrast.
- Clear navigation.
- Compact and meaningful information cards.
- Subtle Framer Motion animations.
- Consistent spacing and typography.
- Avoid unnecessary gradients.
- Avoid oversized decorative cards.
- Avoid cluttered dashboards.

Create a reusable design system containing:

- Buttons.
- Form controls.
- Navigation.
- Footer.
- Candidate cards.
- Party badges.
- Verification badges.
- Metric cards.
- Tables.
- Dialogs.
- Dropdown menus.
- Pagination.
- Empty states.
- Loading skeletons.
- Confirmation dialogs.
- Notification components.

Use a logo placeholder until an official Campaignner logo is supplied. Do not invent or permanently establish an alternative brand identity.

---

# PART 5: USER ROLES AND ACCESS CONTROL

Campaignner has three primary roles.

## 5.1 Citizen

A citizen is the default user.

Permissions:

- Register and authenticate.
- Browse political candidates.
- Search and filter candidates.
- View candidate profiles.
- Endorse candidates.
- Withdraw endorsements.
- Share candidate profiles.
- Share campaign content.
- Recommend candidates through referral links.
- View personal endorsement history.
- View personal sharing activity.
- View recommendation analytics.
- Manage profile settings.
- Request account deletion.

Citizens must not have access to candidate management or administrative functions.

## 5.2 Candidate

A candidate account is available only after administrative approval.

Permissions:

- Access candidate dashboard.
- Manage approved candidate profile.
- Update permitted campaign information.
- Upload campaign materials.
- Publish and unpublish approved content.
- View candidate endorsement statistics.
- View sharing and recommendation analytics.
- Manage authorized campaign managers, where permitted.

Candidates must not be able to approve themselves, modify their verification status, or access another candidate's private dashboard.

## 5.3 Administrator

Administrators manage the entire platform.

Permissions:

- Manage users.
- Review candidate applications.
- Approve or reject candidate applications.
- Manage candidate records.
- Verify, suspend, or revoke candidate verification.
- Manage political parties.
- Manage campaign content.
- Manage featured candidates.
- Manage election cycles.
- View platform analytics.
- Manage platform settings.
- Review audit logs.
- Manage user restrictions and account status.

There must be no public administrator registration.

Administrator accounts must be provisioned through a secure server-side seed or controlled administrative process.

## 5.4 Authentication and authorization

Use Clerk exclusively for authentication.

Supported authentication providers:

- Google.
- Facebook.
- X.

Do not implement:

- Email/password authentication.
- Phone OTP.
- Magic-link authentication.
- Alternative authentication providers.

New social-login users automatically receive the `citizen` role.

Candidate access must only be granted after administrative approval and secure onboarding.

The MongoDB user record must be the authoritative source for application roles and approval status.

Clerk metadata may support application context but must not independently grant protected application privileges.

Implement:

- Server-side Clerk session validation.
- Role-based access control.
- Route protection.
- Protected API handlers.
- Authorization checks on every sensitive mutation.
- Verified Clerk webhook signatures.
- Secure account linking.
- Protection against privilege escalation.

---

# PART 6: PUBLIC WEBSITE

Create the following public routes:

- `/`
- `/candidates`
- `/candidates/[slug]`
- `/how-it-works`
- `/about`
- `/contact`
- `/candidate-enrolment`
- `/r/[code]`
- `/privacy`
- `/terms`
- `/sign-in`

## 6.1 Homepage

### Hero section

Headline:

**Political Support Starts With You.**

Description:

"Discover political candidates, publicly endorse the people you support, and share their campaigns through your personal network."

Primary CTA: **Explore Candidates**

Secondary CTA: **How It Works**

### How it works

Display three steps:

**1. Discover**

Explore verified political candidates and learn about their experience, positions, parties, and campaign priorities.

**2. Endorse**

Publicly express voluntary support for the candidate you believe in.

**3. Share & Recommend**

Introduce candidates to your personal network through your preferred communication channels.

### Additional homepage sections

- Featured candidates.
- Platform aggregate statistics.
- How Campaignner works.
- Why candidate verification matters.
- Candidate enrolment CTA.
- Footer with company information, legal pages, and contact details.

Featured candidates must be controlled by administrators.

Do not use fabricated platform statistics.

## 6.2 Candidate directory

Route: `/candidates`

Create a searchable, filterable candidate directory.

Filters:

- Candidate name.
- Political party.
- State.
- Constituency.
- Political position.
- Election cycle.
- Verification status.

Requirements:

- Server-side filtering.
- Pagination.
- Search debounce where appropriate.
- Alphabetical default sorting.
- Responsive candidate cards.
- No ranking by political preference or inferred popularity.
- No recommendation algorithm based on users' political profiles.

Each candidate card should display:

- Candidate photo.
- Full name.
- Political party.
- Office being contested.
- State and constituency.
- Verification badge, where applicable.
- Endorsement count.
- View Profile CTA.

## 6.3 Candidate public profile

Route: `/candidates/[slug]`

Display:

- Candidate photograph.
- Full name.
- Political party.
- Political position.
- State.
- Constituency.
- Election cycle.
- Verification badge.
- Biography.
- Campaign statement.
- Manifesto.
- Campaign photographs and videos.
- Published campaign announcements.
- Website and social media links.
- Endorsement count.

Primary actions:

- Endorse.
- Share Profile.
- Recommend.

### Endorsement requirements

An endorsement must:

- Require authentication.
- Be voluntary and explicit.
- Be associated with an approved candidate.
- Be limited to one active endorsement per citizen per candidate.
- Support withdrawal.
- Support re-endorsement after withdrawal.
- Require confirmation before submission.
- Display a success notification.
- Offer an optional sharing prompt after successful endorsement.

Use one persistent endorsement record per user/candidate pair.

Do not create duplicate endorsement records.

Use atomic database operations and reliable counter updates.

Endorsement records must distinguish:

- Active.
- Withdrawn.

Do not represent endorsements as actual votes or confirmed voting intentions.

---

# PART 7: CITIZEN DASHBOARD

Create:

- `/dashboard`
- `/dashboard/endorsements`
- `/dashboard/sharing`
- `/dashboard/recommendations`
- `/dashboard/settings`

## 7.1 Dashboard overview

Display genuine user-specific statistics:

- Number of candidates endorsed.
- Number of recorded shares.
- Number of recommendations.
- Recommendation link visits.
- Attributed registrations.

## 7.2 My endorsements

Display:

- Candidate photo.
- Candidate name.
- Political party.
- Office.
- Endorsement date.
- Current endorsement status.
- View profile.
- Share profile.
- Withdraw endorsement.

## 7.3 My sharing activity

Display:

- Candidate or campaign content.
- Share destination, where available.
- Share type.
- Date and time.
- Recorded share initiation.

Clearly communicate that a recorded share does not prove delivery, reading, or viewing.

## 7.4 My recommendations

Each citizen receives a unique referral code.

Display:

- Personal recommendation link.
- Copy link.
- Share link.
- Total tracked visits.
- Attributed registrations.
- Conversion rate.
- Referral activity history.

Do not expose the political preferences, endorsements, or private account information of referred users.

## 7.5 Account settings

Allow users to:

- Update permitted profile information.
- Manage privacy preferences.
- View account information.
- Review account activity.
- Request account deletion.

---

# PART 8: PEER-TO-PEER RECOMMENDATION AND REFERRAL SYSTEM

This is one of Campaignner's central product features.

Every citizen must receive a unique referral code.

Example:

`JOHN82X`

Example referral URL:

`https://campaignner.com/r/JOHN82X`

Candidate-specific recommendations may use:

`https://campaignner.com/candidates/candidate-slug?ref=JOHN82X`

## 8.1 Referral tracking

Track:

- Referrer user ID.
- Referral code.
- Candidate ID, where applicable.
- Destination.
- Referral visit timestamp.
- Anonymous session identifier, only where lawful and consented.
- Attributed registration.
- Conversion timestamp.
- Referral status.

## 8.2 Referral attribution rules

Implement:

- First-touch attribution.
- Configurable attribution window.
- Duplicate visit protection.
- Bot filtering.
- Referral code validation.
- Registration attribution through a validated cookie/session.
- Expiration handling.
- Protection against self-referrals.
- Protection against referral manipulation.

A referral visit and a successful registration are separate events.

Do not count repeated page refreshes as new unique visitors.

## 8.3 Sharing channels

Support:

- Native Web Share API.
- WhatsApp.
- Facebook.
- X.
- Telegram.
- Copy link.

Use platform share URLs where appropriate.

Record share initiation only when technically possible.

Never claim that a user successfully delivered a message or that a recipient read it.

## 8.4 Recommendation privacy

The referrer may see aggregate visit and registration statistics.

The referrer must not see:

- Referred users' political endorsements.
- Their candidate preferences.
- Their private profile information.
- Their browsing history.
- Their private account activity.

A referral must never automatically endorse a candidate.

---

# PART 9: CANDIDATE ENROLMENT AND APPROVAL

Candidates cannot create verified candidate accounts directly.

They must submit an application for administrative review.

## 9.1 Enrolment page

Route: `/candidate-enrolment`

Provide two enrolment methods:

1. Contact the official Campaignner administration email.
2. Submit the online candidate enrolment form.

Use a configurable official email address. Suggested default:

`admin@campaignner.com`

Do not hardcode the address throughout the application.

## 9.2 Application form

Collect:

- Full name.
- Email address.
- Phone number.
- Political party.
- Political position.
- State.
- Constituency.
- Election cycle.
- Website, optional.
- Candidate introduction.
- Additional information.
- Supporting documents, optional.
- Consent to application processing.

Use React Hook Form and Zod.

Upload supporting documents securely.

## 9.3 Application workflow

On submission:

1. Validate the form.
2. Generate a unique application reference.
3. Store the application in MongoDB.
4. Set status to `pending`.
5. Send applicant acknowledgement through Resend.
6. Notify the administrator.
7. Display submission confirmation and reference number.

Application statuses:

- `pending`
- `under_review`
- `additional_information_required`
- `approved`
- `rejected`
- `archived`

## 9.4 Administrative review

Administrators must be able to:

- View applications.
- Search applications.
- Filter by status.
- View submitted information.
- Review supporting documents.
- Add internal notes.
- Approve.
- Reject.
- Request additional information.
- Archive.

All administrative decisions must be logged.

## 9.5 Candidate approval and onboarding

When an application is approved:

1. Create or activate the candidate record.
2. Set verification status to verified.
3. Generate a candidate slug.
4. Create a secure, expiring onboarding invitation.
5. Notify the candidate.
6. Allow the candidate to authenticate using Google, Facebook, or X through Clerk.
7. Link the authenticated Clerk identity to the approved candidate record.
8. Activate candidate dashboard access.

The invitation must be single-use, time-limited, and securely validated.

The candidate must not be able to claim another person's approved application.

Rejected applicants must receive a notification.

---

# PART 10: CANDIDATE DASHBOARD AND CONTENT MANAGEMENT

Routes:

- `/candidate/dashboard`
- `/candidate/profile`
- `/candidate/content`
- `/candidate/analytics`

## 10.1 Candidate dashboard

Display:

- Total endorsements.
- Endorsement growth.
- Recorded shares.
- Recommendation visits.
- Attributed registrations.
- Published content.
- Recent activity.

Only display data belonging to the authenticated candidate.

## 10.2 Candidate profile management

Allow candidates to update permitted fields:

- Biography.
- Campaign statement.
- Profile image.
- Manifesto.
- Website.
- Social links.
- Approved contact information.

Sensitive fields such as party affiliation, election cycle, constituency, verification status, and approval state must have appropriate administrative controls.

## 10.3 Campaign content management

Candidates and authorized campaign managers may upload:

- Campaign posters.
- Campaign photographs.
- Short videos.
- Campaign statements.
- Manifesto documents.
- Announcements.

Each content item should include:

- Title.
- Caption.
- Content type.
- Media URL.
- Thumbnail.
- Alt text.
- Publication status.
- Creation date.
- Publisher.

Content statuses:

- `draft`
- `published`
- `archived`

Use Cloudinary for uploads, transformations, and media delivery.

Implement signed upload workflows and file validation.

Allow candidates to:

- Create content.
- Preview content.
- Publish content.
- Unpublish content.
- Archive content.
- Share content.

## 10.4 Candidate analytics

Display:

- Total endorsements.
- Unique endorsers.
- Endorsement trends.
- Recorded share initiations.
- Share platform breakdown where available.
- Recommendation visits.
- Attributed registrations.
- Published content performance.

Do not expose private political choices or individual citizen identities unnecessarily.

---

# PART 11: ADMINISTRATIVE DASHBOARD

Create the following routes:

- `/admin`
- `/admin/users`
- `/admin/candidates`
- `/admin/candidate-requests`
- `/admin/parties`
- `/admin/content`
- `/admin/analytics`
- `/admin/settings`
- `/admin/audit-logs`

## 11.1 Admin overview

Display genuine MongoDB-derived metrics:

- Total registered users.
- Approved candidates.
- Active endorsements.
- Recorded shares.
- Recommendation visits.
- Pending candidate applications.

Never hardcode dashboard metrics.

## 11.2 User management

Administrators must be able to:

- View registered users.
- Search by name or email.
- Filter by role.
- Filter by account status.
- Filter by registration date.
- View permitted user information.
- Suspend accounts.
- Reactivate accounts.
- Restrict endorsement privileges.
- Record reasons for restrictions.
- Review relevant audit history.

Do not expose sensitive political information unnecessarily.

## 11.3 Candidate management

Provide:

- Candidate search.
- Party filter.
- State filter.
- Position filter.
- Status filter.
- Create candidate.
- Edit candidate.
- Approve candidate.
- Suspend candidate.
- Archive candidate.
- Verify candidate.
- Revoke verification.
- Feature candidate.

All important changes must be audited.

## 11.4 Political party management

Administrators must be able to:

- Create parties.
- Edit parties.
- Upload party logos.
- Add abbreviations.
- Add descriptions.
- Activate or deactivate parties.

## 11.5 Campaign content management

Allow administrators to:

- Review published campaign content.
- Remove policy-violating content.
- Suspend publishing privileges.
- Feature candidates.
- Manage homepage content.
- Publish platform announcements.

Do not introduce comments moderation because comments do not exist in the product.

## 11.6 Platform analytics

Use Recharts for visualization.

Required analytics:

**Users**
- Daily registrations.
- Weekly registrations.
- Monthly registrations.
- Active accounts.

**Candidate applications**
- Received.
- Approved.
- Rejected.
- Pending.
- Additional information requested.

**Endorsements**
- Total active endorsements.
- Daily endorsement trends.
- Monthly endorsement trends.
- Unique endorsers.

**Sharing**
- Total recorded shares.
- Platform breakdown where available.
- Candidate profile shares.
- Campaign content shares.

**Recommendations**
- Recommendation visits.
- Attributed registrations.
- Conversion rate.

Provide filters:

- Today.
- Last 7 days.
- Last 30 days.
- Last 90 days.
- This year.
- Custom date range.

Analytics must use aggregated data and protect individual citizens' political privacy.

## 11.7 Audit logs

Record:

- Administrator actions.
- Candidate approval decisions.
- Verification changes.
- User suspensions.
- Content removals.
- Party changes.
- Platform configuration changes.
- Sensitive access and authorization events where appropriate.

Include actor, action, target, timestamp, and non-sensitive metadata.

Audit records must not be casually editable or deletable by ordinary administrators.

## 11.8 Platform settings

Allow administrators to configure:

- Platform name and branding.
- Official contact email.
- Candidate enrolment email.
- Support email.
- Referral attribution window.
- Candidate verification policies.
- Election cycles.
- Email templates.
- Privacy settings.
- Homepage content.

Sensitive configuration must remain server-side.

---

# PART 12: MONGODB DATABASE ARCHITECTURE

Use Mongoose models with TypeScript types, validation, and appropriate indexes.

## 12.1 Users

Collection: `users`

Fields:

- `clerkUserId`
- `name`
- `email`
- `avatar`
- `role`: citizen, candidate, admin
- `status`: active, suspended, restricted
- `referralCode`
- `referredBy`
- `provider`: google, facebook, x
- `consent`
- `createdAt`
- `updatedAt`

Indexes:

- Unique Clerk user ID.
- Unique referral code.
- Normalized email index where appropriate.

## 12.2 Candidates

Collection: `candidates`

Fields:

- `fullName`
- `slug`
- `image`
- `bio`
- `campaignStatement`
- `partyId`
- `position`
- `state`
- `constituency`
- `electionCycle`
- `manifesto`
- `website`
- `socialLinks`
- `status`: pending, approved, suspended, archived
- `verification`: unverified, verified, revoked
- `applicationId`
- `ownerUserId`
- `campaignManagers`
- `endorsementCount`
- `createdAt`
- `updatedAt`

Indexes:

- Unique slug.
- Party.
- State.
- Position.
- Election cycle.
- Status.
- Verification.

## 12.3 Candidate applications

Collection: `candidateApplications`

Fields:

- `reference`
- `applicantName`
- `email`
- `phone`
- `partyId`
- `position`
- `state`
- `constituency`
- `electionCycle`
- `website`
- `introduction`
- `additionalInformation`
- `supportingDocuments`
- `status`
- `adminNotes`
- `reviewedBy`
- `reviewedAt`
- `candidateId`
- `createdAt`
- `updatedAt`

Use a unique application reference.

## 12.4 Parties

Collection: `parties`

Fields:

- `name`
- `abbreviation`
- `logo`
- `description`
- `status`
- `createdAt`
- `updatedAt`

## 12.5 Endorsements

Collection: `endorsements`

Fields:

- `userId`
- `candidateId`
- `status`: active, withdrawn
- `endorsedAt`
- `withdrawnAt`
- `createdAt`
- `updatedAt`

Required compound unique index:

`{ userId: 1, candidateId: 1 }`

Implement atomic endorsement and withdrawal operations.

## 12.6 Shares

Collection: `shares`

Fields:

- `userId`
- `candidateId`
- `contentId`
- `destination`
- `shareType`
- `referralCode`
- `createdAt`

Share types:

- `candidate_profile`
- `campaign_content`

## 12.7 Referrals

Collection: `referrals`

Fields:

- `referrerId`
- `referredUserId`
- `referralCode`
- `candidateId`
- `destination`
- `anonymousSessionId`
- `visitCount`
- `registrationStatus`
- `firstVisitAt`
- `convertedAt`

Apply appropriate privacy controls, attribution validation, and duplicate protection.

## 12.8 Campaign contents

Collection: `campaignContents`

Fields:

- `candidateId`
- `title`
- `caption`
- `contentType`
- `mediaUrl`
- `thumbnailUrl`
- `altText`
- `status`
- `createdBy`
- `publishedAt`
- `createdAt`
- `updatedAt`

## 12.9 Audit logs

Collection: `auditLogs`

Fields:

- `actor`
- `action`
- `target`
- `timestamp`
- `metadata`

Avoid storing unnecessary sensitive data.

## 12.10 Notifications

Collection: `notifications`

Fields:

- `userId`
- `type`
- `title`
- `message`
- `readAt`
- `createdAt`

Implement appropriate indexes and retention policies where needed.

---

# PART 13: API AND SERVER ACTION ARCHITECTURE

Implement protected, validated endpoints.

Use consistent response structures, appropriate HTTP status codes, and centralized error handling.

## User endpoints

- `GET /api/users/me`
- `PATCH /api/users/profile`
- `GET /api/users/referral`
- `GET /api/users/activity`

## Candidate endpoints

- `GET /api/candidates`
- `GET /api/candidates/[slug]`
- `GET /api/candidates/featured`
- `POST /api/candidates/[id]/endorse`
- `POST /api/candidates/[id]/withdraw`
- `POST /api/candidates/[id]/share`

## Candidate applications

- `POST /api/candidate-applications`
- `GET /api/candidate-applications/status`

## Referral endpoints

- `GET /api/referrals`
- `POST /api/referrals/track`
- `POST /api/referrals/convert`

## Campaign content

- `GET /api/campaign-content`
- `POST /api/campaign-content`
- `PATCH /api/campaign-content/[id]`
- `DELETE /api/campaign-content/[id]`
- `POST /api/campaign-content/[id]/share`

## Admin endpoints

Implement protected administrative endpoints for:

- Analytics.
- Users.
- Candidates.
- Candidate applications.
- Parties.
- Campaign content.
- Platform settings.
- Audit logs.

### API requirements

Every endpoint must implement:

- Authentication where required.
- Role-based authorization.
- Input validation using Zod.
- Resource ownership checks.
- Pagination where appropriate.
- Rate limiting for sensitive operations.
- Consistent error handling.
- Safe logging.

Never rely on hiding a button or page as the only authorization mechanism.

---

# PART 14: EMAIL AND NOTIFICATION SYSTEM

Use Resend for transactional email.

Create a centralized email service and reusable branded HTML or React Email templates.

Required email events:

1. Citizen registration confirmation.
2. Candidate application received.
3. New candidate application administrator notification.
4. Candidate application approved.
5. Candidate application rejected.
6. Additional information requested.
7. Candidate onboarding invitation.
8. Candidate profile approval.
9. Candidate suspension or verification change.
10. Endorsement confirmation.
11. Account security notification.

### Email requirements

- Use a verified sending domain.
- Store API keys server-side.
- Centralize email configuration.
- Implement delivery error logging.
- Prevent duplicate notifications.
- Use branded templates.
- Provide meaningful subject lines.
- Use safe, expiring invitation URLs.

Environment variables:

`RESEND_API_KEY`

`RESEND_FROM_EMAIL`

`ADMIN_EMAIL`

`SUPPORT_EMAIL`

---

# PART 15: CLOUDINARY MEDIA MANAGEMENT

Use Cloudinary for:

- Candidate photographs.
- Political party logos.
- Campaign posters.
- Campaign images.
- Campaign videos.
- Supporting documents, where supported.

Implement:

- Signed uploads.
- Server-side authorization.
- File type validation.
- File size limits.
- Image transformations.
- Video thumbnails.
- Responsive image delivery.
- Secure asset deletion where appropriate.

Never expose Cloudinary secrets to the client.

---

# PART 16: PROGRESSIVE WEB APPLICATION

Campaignner must be installable as a PWA.

Implement:

- Web app manifest.
- Service worker.
- App icons.
- Maskable icons.
- Offline fallback.
- Standalone display.
- Theme colour.
- Background colour.
- Mobile-responsive navigation.
- Optimized loading.

Manifest settings:

- Name: Campaignner.
- Short name: Campaignner.
- Start URL: `/`.
- Display: `standalone`.
- Theme colour: `#1565C0`.
- Background: white.

Provide appropriate 192px and 512px application icons.

### Offline requirements

Cache:

- Static application assets.
- Publicly accessible candidate profiles where safe.
- Public shell resources.

Do not cache:

- Admin pages.
- Private dashboard information.
- Authentication tokens.
- Sensitive personal data.
- Private endorsement records.

Do not allow offline endorsements or other sensitive mutations.

### Mobile experience

Prioritize:

- One-handed navigation.
- Fast candidate discovery.
- Clear endorsement action.
- Native sharing.
- Compact candidate cards.
- Low-bandwidth performance.
- Accessible touch targets.

---

# PART 17: SECURITY, PRIVACY AND COMPLIANCE

Security must be integrated into the application from the beginning.

Implement:

- Clerk session verification.
- Server-side RBAC.
- Secure candidate invitations.
- Clerk webhook signature verification.
- Zod validation.
- Rate limiting.
- MongoDB input sanitization.
- Secure HTTP headers.
- CSRF protection where applicable.
- IDOR protection.
- Privilege escalation protection.
- Signed Cloudinary uploads.
- Secure cookie settings.
- Atomic endorsement operations.
- Referral abuse prevention.
- Duplicate and replay protection.
- Audit logging.
- Safe error messages.
- No sensitive secrets in client bundles.

### Privacy principles

- Obtain appropriate user consent.
- Provide withdrawal and account deletion processes.
- Protect referral confidentiality.
- Do not sell citizens' political engagement data.
- Do not infer political preferences for unrelated purposes.
- Minimize personally identifiable information in analytics.
- Protect candidate and citizen account information.
- Avoid unnecessary collection of sensitive personal information.

### Nigerian compliance

Design the application to support applicable Nigerian data protection requirements, including the Nigeria Data Protection Act, and relevant electoral and campaign-related obligations.

Before public launch, obtain appropriate legal review of:

- Political endorsement disclosures.
- Candidate verification procedures.
- Data processing and retention.
- Referral attribution and consent.
- Political campaign content.
- Platform responsibilities during election periods.

Do not claim that using Campaignner constitutes actual voting or electoral participation.

---

# PART 18: ADDITIONAL MVP FEATURES

Implement the following features where practical within the MVP:

## 18.1 Candidate verification badge

Show a verified badge only for candidates whose verification status is approved by an authorized administrator.

## 18.2 Featured candidates

Administrators can select and remove featured candidates from the homepage.

## 18.3 Election cycle management

Support multiple election cycles and allow candidate records to be associated with the relevant election.

## 18.4 Candidate QR codes

Generate QR codes linking to public candidate profiles.

Track QR visits using the same privacy-compliant referral and analytics system.

## 18.5 Shareable endorsement cards

Allow citizens to generate a shareable endorsement graphic.

The graphic should contain:

- Candidate photograph.
- Candidate name.
- Political party.
- Political office.
- Verification badge, where applicable.
- Campaignner branding.
- Candidate profile URL.
- Endorsement count only when its freshness can be established.

Do not imply that a generated graphic represents a new endorsement unless the endorsement has been successfully recorded.

## 18.6 CSV reports

Allow authorized administrators to export aggregate platform reports.

Avoid exporting individual political preferences unnecessarily.

## 18.7 Open Graph metadata

Implement dynamic Open Graph and social preview metadata for:

- Candidate profiles.
- Campaign content.
- Public candidate information pages.

## 18.8 Account deletion

Allow citizens to request deletion of their accounts.

Implement an appropriate data deletion or anonymization process that also respects legal retention obligations and the integrity of aggregate records.

---

# PART 19: RECOMMENDED PROJECT STRUCTURE

Use a maintainable structure similar to the following:

```text
campaignner/
├── public/
│   ├── icons/
│   ├── images/
│   ├── manifest.json
│   └── offline.html
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── candidates/
│   │   │   ├── how-it-works/
│   │   │   ├── about/
│   │   │   ├── contact/
│   │   │   ├── candidate-enrolment/
│   │   │   └── r/
│   │   │
│   │   ├── (auth)/
│   │   │   └── sign-in/
│   │   │
│   │   ├── dashboard/
│   │   ├── candidate/
│   │   ├── admin/
│   │   │
│   │   └── api/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── public/
│   │   ├── candidate/
│   │   ├── dashboard/
│   │   └── admin/
│   │
│   ├── lib/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── email/
│   │   ├── cloudinary/
│   │   ├── referral/
│   │   ├── validation/
│   │   ├── analytics/
│   │   └── utils/
│   │
│   ├── models/
│   ├── services/
│   ├── repositories/
│   ├── actions/
│   ├── hooks/
│   ├── types/
│   ├── constants/
│   └── middleware.ts
│
├── tests/
├── scripts/
├── .env.example
├── README.md
├── next.config.ts
├── tsconfig.json
└── package.json
```

Adjust the structure where necessary, but preserve clear separation between application routes, components, data models, services, and business logic.

---

# PART 20: ENVIRONMENT VARIABLES

Create a complete `.env.example`.

Include:

```env
# Application
NEXT_PUBLIC_APP_URL=
NODE_ENV=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# MongoDB
MONGODB_URI=

# Resend
RESEND_API_KEY=
RESEND_FROM_EMAIL=
ADMIN_EMAIL=
SUPPORT_EMAIL=

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Security
INVITATION_SECRET=
REFERRAL_COOKIE_SECRET=
```

Add other variables only where required.

Never commit real credentials.

Document the purpose of every variable in the README.

---

# PART 21: DEVELOPMENT AND IMPLEMENTATION PHASES

Implement the project in six controlled phases.

## Phase 1: Foundation and architecture

Build:

- Next.js application.
- TypeScript configuration.
- Tailwind CSS.
- Shadcn/ui.
- Clerk authentication.
- MongoDB connection.
- Mongoose models.
- Shared types.
- Zod validation.
- Authorization utilities.
- Global layout.
- Brand design system.
- Secure administrator seed.

Acceptance criteria:

- Application runs successfully.
- Social authentication works.
- MongoDB connection works.
- Citizen accounts are automatically created.
- Role protection works.
- Administrator accounts are provisioned securely.

## Phase 2: Public platform and candidate enrolment

Build:

- Homepage.
- Candidate directory.
- Candidate profile.
- Search and filters.
- Candidate enrolment page.
- Application persistence.
- Resend email integration.
- Candidate application administration.

Acceptance criteria:

- Candidates can submit applications.
- Applications are saved in MongoDB.
- Applicant and administrator emails are delivered.
- Administrators can review applications.
- No applicant can approve themselves.

## Phase 3: Endorsement, sharing and recommendations

Build:

- Endorsement functionality.
- Withdrawal functionality.
- Endorsement counters.
- Share actions.
- Referral code generation.
- Referral tracking.
- Registration attribution.
- Privacy controls.

Acceptance criteria:

- Citizens can endorse approved candidates.
- Duplicate active endorsements are prevented.
- Withdrawal works.
- Re-endorsement works.
- Share events are recorded accurately.
- Referral visits and registrations are tracked separately.
- Referrers cannot view referred users' political choices.

## Phase 4: Citizen and candidate dashboards

Build:

- Citizen dashboard.
- Endorsement history.
- Sharing activity.
- Recommendation analytics.
- Candidate onboarding.
- Candidate dashboard.
- Candidate profile management.
- Campaign content management.
- Cloudinary integration.
- Candidate analytics.

Acceptance criteria:

- Citizens see only their own private dashboard data.
- Candidates see only their authorized candidate information.
- Candidate onboarding requires a valid invitation.
- Content uploads and publishing work.
- Analytics use actual database records.

## Phase 5: Administrative dashboard

Build:

- Admin overview.
- User management.
- Candidate management.
- Candidate application review.
- Party management.
- Campaign content moderation.
- Analytics.
- Platform settings.
- Audit logs.
- CSV reports.

Acceptance criteria:

- All administrative operations require authorized admin access.
- Dashboard metrics are database-driven.
- Administrative decisions are logged.
- Candidate approval and verification work.
- User restrictions work.
- Analytics protect citizen privacy.

## Phase 6: PWA, testing and deployment

Build:

- PWA manifest.
- Service worker.
- Offline fallback.
- Responsive refinements.
- Accessibility improvements.
- Performance optimizations.
- Security testing.
- Automated tests.
- Vercel deployment configuration.

Acceptance criteria:

- Application builds successfully.
- PWA installation works on supported platforms.
- Sensitive pages are not cached.
- Critical workflows pass automated tests.
- No critical TypeScript or build errors remain.
- Production environment variables are documented.
- Deployment instructions are complete.

---

# PART 22: TESTING REQUIREMENTS

Use appropriate unit, integration, and end-to-end testing tools.

Test the following critical workflows.

### Authentication

- Google sign-in.
- Facebook sign-in.
- X sign-in.
- Automatic citizen role assignment.
- Unauthorized access prevention.
- Secure administrator access.

### Candidate applications

- Valid application submission.
- Invalid application rejection.
- Duplicate or abusive submission handling.
- Administrator notification.
- Application approval.
- Application rejection.
- Invitation expiry.
- Candidate onboarding.

### Endorsements

- Successful endorsement.
- Duplicate endorsement prevention.
- Withdrawal.
- Re-endorsement.
- Unauthorized endorsement prevention.
- Counter consistency.

### Sharing and referrals

- Referral code generation.
- Valid referral visit.
- Invalid referral code.
- Duplicate visit handling.
- Successful registration attribution.
- Self-referral prevention.
- Referral expiry.
- Privacy protection.

### Dashboards

- Citizen data isolation.
- Candidate data isolation.
- Administrator access control.
- Correct metric calculations.
- Empty states.
- Error states.

### Media

- Valid upload.
- Invalid file rejection.
- Unauthorized upload prevention.
- Content publishing.
- Content archiving.

---

# PART 23: FINAL DELIVERY REQUIREMENTS

The completed MVP must include:

1. Complete Next.js application source code.
2. Structured project folder architecture.
3. Mongoose models and database indexes.
4. Clerk authentication integration.
5. Role-based authorization.
6. Candidate application and approval workflow.
7. Resend email service and templates.
8. Cloudinary upload and media integration.
9. Public candidate directory and profiles.
10. Citizen endorsement functionality.
11. Share and referral tracking.
12. Citizen dashboard.
13. Candidate dashboard.
14. Administrative dashboard.
15. Database-driven analytics.
16. Audit logs.
17. PWA configuration.
18. Secure administrator seed script.
19. `.env.example`.
20. README and setup instructions.
21. Deployment instructions.
22. Automated tests for critical workflows.

### Final quality expectations

The application must be:

- Functional.
- Secure.
- Responsive.
- Maintainable.
- Accessible.
- Scalable.
- Database-driven.
- Production-oriented.

Do not deliver a static visual prototype.

Do not use hardcoded statistics to simulate platform activity.

Do not leave critical functionality as TODO comments.

Do not implement prohibited social networking features.

Do not allow users to manipulate endorsements, referral counts, or verification status.

Do not expose private political preferences through referral or analytics features.

If an external integration requires account credentials or user authorization, implement the integration correctly and document the exact configuration required. Do not pretend the integration is active without credentials.

---

# PART 24: FINAL INSTRUCTION TO THE AI CODING AGENT

Before implementation, read this entire specification and produce:

1. A concise technical architecture.
2. A detailed implementation checklist.
3. A proposed database relationship map.
4. A route and access-control map.
5. A list of required external service configurations.
6. A phased development plan.

Then begin Phase 1.

Implement the application incrementally and verify each phase before moving forward.

Make sound engineering decisions where minor details are unspecified, but do not change the core product proposition, user roles, authentication restrictions, or prohibited features.

**The ultimate goal is to deliver Campaignner as a working, trustworthy, scalable public political endorsement and peer-to-peer recommendation platform for the Nigerian market.**

**Campaignner: Endorse. Share. Recommend.**