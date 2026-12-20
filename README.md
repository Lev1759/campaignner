# Campaignner

**Endorse. Share. Recommend.**  
Public political endorsement, campaign material sharing, and peer-to-peer recommendation platform for Nigeria.

## Overview

Campaignner provides a structured, non-partisan civic infrastructure where:

- **Citizens** authenticate via Google, Facebook, or X (Clerk), inspect verified Nigerian candidate profiles and manifestos, publicly endorse supported candidates (one active endorsement per citizen per candidate, revocable anytime), share verified campaign materials across external communication channels, and track anonymized peer-to-peer recommendation metrics.
- **Candidates** apply through the formal Candidate Enrolment process (`/candidate-enrolment`), undergo manual administrative verification, claim single-use cryptographic onboarding invitations (`/candidate/onboarding`), manage official biographies, manifestos, and campaign materials, and monitor campaign analytics.
- **Administrators** govern platform verification, review enrolment requests, moderate published campaign content, manage political parties and election cycles, inspect immutable audit logs, and export platform reports.

Campaignner intentionally excludes comments, replies, forums, debates, direct messaging, likes/reactions, social feeds, paid endorsements, and popularity ranking algorithms.

## Architecture & Tech Stack

- **Framework**: Next.js 16 (App Router) with TypeScript (strict mode)
- **Styling & UI**: Tailwind CSS v4, Shadcn/ui primitives, Lucide React
- **Authentication & RBAC**: Clerk (`@clerk/nextjs`) + Svix webhook sync + MongoDB role authority (`citizen`, `candidate`, `admin`)
- **Database**: MongoDB with Mongoose models and unique partial/compound indexes
- **Media Storage**: Cloudinary signed uploads (`/api/media/sign`)
- **Transactional Email**: Resend (`/lib/email/resend.ts`)
- **Analytics & Sharing**: Recharts, QRCode, Web Share API, HTML5 Canvas endorsement cards
- **PWA**: Web App Manifest (`/app/manifest.ts`), Service Worker (`/public/sw.js`), Offline fallback (`/public/offline.html`)
- **Testing**: Vitest (`npm test`)

## Environment Variables

Copy `.env.example` to `.env.local` and configure the following variables:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Canonical base URL (e.g. `https://campaignner.com` or `http://localhost:3000`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable browser key |
| `CLERK_SECRET_KEY` | Clerk server secret key |
| `CLERK_WEBHOOK_SECRET` | Svix signing secret for `/api/webhooks/clerk` |
| `MONGODB_URI` | MongoDB connection string |
| `RESEND_API_KEY` | Resend transactional email API key |
| `RESEND_FROM_EMAIL` | Verified sender address for Campaignner emails |
| `ADMIN_EMAIL` / `SUPPORT_EMAIL` | Official platform governance & support addresses |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary signed upload credentials |
| `INVITATION_SECRET` | Secret for HMAC-hashing single-use candidate onboarding tokens |
| `REFERRAL_COOKIE_SECRET` | Secret for HMAC-signing attribution cookies (`camp_ref`) |

## Local Setup & Seeding

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env.local` using `.env.example`.
3. In the Clerk Dashboard, enable **only Google, Facebook, and X (Twitter)** social OAuth providers and point your Clerk Webhook endpoint (`user.created`, `user.updated`, `user.deleted`) to `/api/webhooks/clerk`.
4. Seed default Nigerian political parties, platform settings, and the initial admin user:
   ```bash
   SEED_ADMIN_EMAIL="admin@campaignner.com" npx tsx scripts/seed-admin.ts
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Run verification checks:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Deployment (Vercel)

1. Push the repository and connect it to Vercel.
2. Add all environment variables from `.env.example` to Vercel Project Settings.
3. Configure your production Clerk webhook URL (`https://<your-domain>/api/webhooks/clerk`) and Cloudinary upload folders.
4. Build command: `npm run build`.
