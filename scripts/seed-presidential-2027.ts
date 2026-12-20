/**
 * Idempotent seed script for the INEC Final List of Candidates —
 * Presidential Election (Jan, 2027).
 *
 * Extracted from the attached PDF:
 * /assets/aistudio/b5af9099-864c-4d5e-924d-e1a2c771c529-final-list-presidential_89760a49.pdf
 *
 * Note: SN 1 (Party A — Accord) has blank candidate fields marked "COURT ORDER"
 * and is therefore not inserted as a candidate profile.
 *
 * Usage:
 *   npx tsx scripts/seed-presidential-2027.ts
 */

import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { Candidate, Party } from "../models";

function loadEnvLocal() {
  if (process.env.MONGODB_URI) return;
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line
      .slice(eq + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const PARTIES = [
  { abbreviation: "A", name: "Accord" },
  { abbreviation: "AA", name: "Action Alliance" },
  { abbreviation: "AAC", name: "African Action Congress" },
  { abbreviation: "ADC", name: "African Democratic Congress" },
  { abbreviation: "ADP", name: "Action Democratic Party" },
  { abbreviation: "APC", name: "All Progressives Congress" },
  { abbreviation: "APM", name: "Allied Peoples Movement" },
  { abbreviation: "APP", name: "Action Peoples Party" },
  { abbreviation: "BP", name: "Boot Party" },
  { abbreviation: "DLA", name: "Democratic Leadership Alliance" },
  { abbreviation: "LP", name: "Labour Party" },
  { abbreviation: "NDC", name: "Nigeria Democratic Congress" },
  { abbreviation: "NDP", name: "National Democratic Party" },
  { abbreviation: "NRM", name: "National Rescue Movement" },
  { abbreviation: "PDP", name: "Peoples Democratic Party" },
  { abbreviation: "PRP", name: "Peoples Redemption Party" },
  { abbreviation: "SDP", name: "Social Democratic Party" },
  { abbreviation: "YPP", name: "Young Progressives Party" },
  { abbreviation: "ZLP", name: "Zenith Labour Party" },
];

interface SeedCandidateInput {
  serialNumber: number;
  partyAbbreviation: string;
  fullName: string;
  slug: string;
  image: string;
  pwd: string;
  age: number;
  gender: "M" | "F";
  qualifications: string;
  runningMate: string;
  runningMatePwd: string;
  runningMateAge: number;
  runningMateGender: "M" | "F";
  runningMateQualifications: string;
  remarks?: string;
}

const CANDIDATES: SeedCandidateInput[] = [
  {
    serialNumber: 2,
    partyAbbreviation: "AA",
    fullName: "RUFAI ADEKUNLE OMO-AJE",
    slug: "aa-rufai-adekunle-omo-aje",
    image: "/images/candidates/aa-rufai-adekunle-omo-aje.webp",
    pwd: "None",
    age: 71,
    gender: "M",
    qualifications: "FLSC WAEC",
    runningMate: "SHEHU HUSSAINI",
    runningMatePwd: "None",
    runningMateAge: 56,
    runningMateGender: "M",
    runningMateQualifications: "FSLC G.S.S, Yabo F.C.E Zaria",
  },
  {
    serialNumber: 3,
    partyAbbreviation: "AAC",
    fullName: "SOWORE OMOYELE",
    slug: "aac-sowore-omoyele",
    image: "/images/candidates/aac-sowore-omoyele.jpg",
    pwd: "None",
    age: 55,
    gender: "M",
    qualifications: "FSLC WAEC MASTERS DEGREE",
    runningMate: "MAGASHI HARUNA GARBA",
    runningMatePwd: "None",
    runningMateAge: 49,
    runningMateGender: "M",
    runningMateQualifications: "FSLC WAEC LLB",
  },
  {
    serialNumber: 4,
    partyAbbreviation: "ADC",
    fullName: "ABUBAKAR ATIKU",
    slug: "adc-abubakar-atiku",
    image: "/images/candidates/adc-abubakar-atiku.jpg",
    pwd: "None",
    age: 79,
    gender: "M",
    qualifications: "F.S.L.C. WASC MA. (INT. RELATIONS)",
    runningMate: "AMAECHI CHIBUIKE ROTIMI",
    runningMatePwd: "None",
    runningMateAge: 61,
    runningMateGender: "M",
    runningMateQualifications: "FSLC WAEC B.A. ENGLISH STUDIES",
  },
  {
    serialNumber: 5,
    partyAbbreviation: "ADP",
    fullName: "ABBAS-BIN ALIYU",
    slug: "adp-abbas-bin-aliyu",
    image: "/images/candidates/adp-abbas-bin-aliyu.webp",
    pwd: "None",
    age: 44,
    gender: "M",
    qualifications: "FSLC SSCE BSC",
    runningMate: "IKE CHINAZAM",
    runningMatePwd: "None",
    runningMateAge: 50,
    runningMateGender: "M",
    runningMateQualifications: "FSLC SSCE BNG",
  },
  {
    serialNumber: 6,
    partyAbbreviation: "APC",
    fullName: "TINUBU BOLA AHMED",
    slug: "apc-tinubu-bola-ahmed",
    image: "/images/candidates/apc-tinubu-bola-ahmed.webp",
    pwd: "None",
    age: 74,
    gender: "M",
    qualifications: "B.Sc",
    runningMate: "SHETTIMA KASHIM",
    runningMatePwd: "None",
    runningMateAge: 59,
    runningMateGender: "M",
    runningMateQualifications: "FSLC GENERAL CERTIFICATE OF EDUCATION B.Sc",
  },
  {
    serialNumber: 7,
    partyAbbreviation: "APM",
    fullName: "MAKINDE OLUSEYI ABIODUN",
    slug: "apm-makinde-oluseyi-abiodun",
    image: "/images/candidates/apm-makinde-oluseyi-abiodun.png",
    pwd: "None",
    age: 58,
    gender: "M",
    qualifications: "BISHOP PHILIPS ACADEMY IBADAN UNIVERSITY OF LAGOS, AKOKA",
    runningMate: "MUSA LAWAL DAURA",
    runningMatePwd: "None",
    runningMateAge: 73,
    runningMateGender: "M",
    runningMateQualifications: "FSLC GCE B.A (HONS) ABU ZARIA",
  },
  {
    serialNumber: 8,
    partyAbbreviation: "APP",
    fullName: "YUSUF KABIRU",
    slug: "app-yusuf-kabiru",
    image: "/images/candidates/app-yusuf-kabiru.webp",
    pwd: "None",
    age: 54,
    gender: "M",
    qualifications: "FSLC SSCE NATIONAL DIPLOMA",
    runningMate: "OFORDILE PEACE EGOBIA",
    runningMatePwd: "None",
    runningMateAge: 47,
    runningMateGender: "F",
    runningMateQualifications: "SSCE",
  },
  {
    serialNumber: 9,
    partyAbbreviation: "BP",
    fullName: "ADENUGA SUNDAY",
    slug: "bp-adenuga-sunday",
    image: "/images/candidates/bp-adenuga-sunday.webp",
    pwd: "None",
    age: 52,
    gender: "M",
    qualifications: "FSLC SSCE Masters",
    runningMate: "MUSTAPHA USMAN TURAKI",
    runningMatePwd: "None",
    runningMateAge: 40,
    runningMateGender: "M",
    runningMateQualifications: "FSLC NABTEB DIPLOMA",
  },
  {
    serialNumber: 10,
    partyAbbreviation: "DLA",
    fullName: "ADEBISI MOSES OLUSOJI",
    slug: "dla-adebisi-moses-olusoji",
    image: "/images/candidates/dla-adebisi-moses-olusoji.webp",
    pwd: "None",
    age: 35,
    gender: "M",
    qualifications: "FSLC SSCE BSc",
    runningMate: "ABUBAKAR NAFISAT USAKU",
    runningMatePwd: "None",
    runningMateAge: 35,
    runningMateGender: "F",
    runningMateQualifications: "FSLC SSCE BSc",
  },
  {
    serialNumber: 11,
    partyAbbreviation: "LP",
    fullName: "OKEREKE SUNDAY CHIBUZO",
    slug: "lp-okereke-sunday-chibuzo",
    image: "/images/candidates/lp-okereke-sunday-chibuzo.webp",
    pwd: "None",
    age: 43,
    gender: "M",
    qualifications:
      "FSLC NABTEC Ph.D., MLS (Distinction), MSC (Distinction) & BSC (Hons) (Nig)",
    runningMate: "KONTO HAJJA BINTU",
    runningMatePwd: "None",
    runningMateAge: 54,
    runningMateGender: "F",
    runningMateQualifications:
      "FSLC WAEC MPH; BSC (Hons) Health Education & Certificate in General Nursing",
  },
  {
    serialNumber: 12,
    partyAbbreviation: "NDC",
    fullName: "OBI PETER GREGORY",
    slug: "ndc-obi-peter-gregory",
    image: "/images/candidates/ndc-obi-peter-gregory.jpg",
    pwd: "None",
    age: 65,
    gender: "M",
    qualifications:
      "ST. AUGUSTINES PRIMARY SCHOOL ANAMBRA CHRIST THE KING COLLEGE (C.K.C) WASC UNN B.A.",
    runningMate: "MUSA MOHAMMED RABIU KWANKWASO",
    runningMatePwd: "None",
    runningMateAge: 69,
    runningMateGender: "M",
    runningMateQualifications:
      "FSLC TTC CRAFT TRAINING CERT., OND, HND, PGD, M.SC, PH.D",
  },
  {
    serialNumber: 13,
    partyAbbreviation: "NDP",
    fullName: "OKWORI ADA ELIZABETH FREDRICK",
    slug: "ndp-okwori-ada-elizabeth-fredrick",
    image: "/images/candidates/ndp-okwori-ada-elizabeth-fredrick.webp",
    pwd: "None",
    age: 48,
    gender: "F",
    qualifications: "FSLC SSCE HND ACCOUNTANCY",
    runningMate: "CHUKWUEMEKA UCHENNA ANTHONY",
    runningMatePwd: "None",
    runningMateAge: 48,
    runningMateGender: "M",
    runningMateQualifications: "FSLC SSCE L.L.B",
  },
  {
    serialNumber: 14,
    partyAbbreviation: "NRM",
    fullName: "OKEREKE NKEM ESTHER",
    slug: "nrm-okereke-nkem-esther",
    image: "/images/candidates/nrm-okereke-nkem-esther.webp",
    pwd: "None",
    age: 43,
    gender: "F",
    qualifications: "FSLC SSCE Bsc, MSC, Phd",
    runningMate: "SULAIMAN NASIR MUHAMMED",
    runningMatePwd: "None",
    runningMateAge: 35,
    runningMateGender: "M",
    runningMateQualifications: "FSLC SSCE",
  },
  {
    serialNumber: 15,
    partyAbbreviation: "PDP",
    fullName: "ONOR SANDY OJANG",
    slug: "pdp-onor-sandy-ojang",
    image: "/images/candidates/pdp-onor-sandy-ojang.webp",
    pwd: "None",
    age: 60,
    gender: "M",
    qualifications: "FSLC W.A.S.C. PH.D",
    runningMate: "UMARU BABANGIDA",
    runningMatePwd: "None",
    runningMateAge: 61,
    runningMateGender: "M",
    runningMateQualifications: "FSLC W.A.S.C. DIPLOMA",
  },
  {
    serialNumber: 16,
    partyAbbreviation: "PRP",
    fullName: "DUKE DONALD",
    slug: "prp-duke-donald",
    image: "/images/candidates/prp-duke-donald.webp",
    pwd: "None",
    age: 64,
    gender: "M",
    qualifications: "FSLC WASC LLB",
    runningMate: "MOHAMMED SULE",
    runningMatePwd: "None",
    runningMateAge: 70,
    runningMateGender: "M",
    runningMateQualifications: "WASC, BSC",
    remarks: "VP: C",
  },
  {
    serialNumber: 17,
    partyAbbreviation: "SDP",
    fullName: "ADEBAYO ADEWOLE EBENEZER",
    slug: "sdp-adebayo-adewole-ebenezer",
    image: "/images/candidates/sdp-adebayo-adewole-ebenezer.webp",
    pwd: "None",
    age: 54,
    gender: "M",
    qualifications: "FSLC WASCE LLB",
    runningMate: "BUGAJE USMAN MUHAMMED",
    runningMatePwd: "None",
    runningMateAge: 74,
    runningMateGender: "M",
    runningMateQualifications: "FSLC SSCE PHD",
  },
  {
    serialNumber: 18,
    partyAbbreviation: "YPP",
    fullName: "AGADA PETER ADA",
    slug: "ypp-agada-peter-ada",
    image: "/images/candidates/ypp-agada-peter-ada.webp",
    pwd: "None",
    age: 54,
    gender: "M",
    qualifications: "WAEC BSc, & MBA",
    runningMate: "KEY PATIENCE NDIDI",
    runningMatePwd: "None",
    runningMateAge: 52,
    runningMateGender: "F",
    runningMateQualifications: "WAEC BSc. & MBA",
  },
  {
    serialNumber: 19,
    partyAbbreviation: "ZLP",
    fullName: "NWANYANWU DANIEL DABERECHUKWU",
    slug: "zlp-nwanyanwu-daniel-daberechukwu",
    image: "/images/candidates/zlp-nwanyanwu-daniel-daberechukwu.webp",
    pwd: "None",
    age: 66,
    gender: "M",
    qualifications: "FSLC WAEC LLB, LLM",
    runningMate: "HASSAN KHALID",
    runningMatePwd: "None",
    runningMateAge: 37,
    runningMateGender: "M",
    runningMateQualifications: "FSLC SSCE PGD",
  },
];

async function run() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is required to seed presidential candidates.");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  const partyIdMap = new Map<string, mongoose.Types.ObjectId>();
  for (const p of PARTIES) {
    const doc = await Party.findOneAndUpdate(
      { abbreviation: p.abbreviation },
      {
        $set: {
          name: p.name,
          abbreviation: p.abbreviation,
          status: "active",
        },
      },
      { upsert: true, new: true }
    );
    partyIdMap.set(p.abbreviation, doc._id as mongoose.Types.ObjectId);
  }
  console.log(`Upserted ${partyIdMap.size} political parties.`);

  for (const c of CANDIDATES) {
    const partyId = partyIdMap.get(c.partyAbbreviation);
    if (!partyId) {
      throw new Error(`Party not found for ${c.partyAbbreviation}`);
    }

    const partyName =
      PARTIES.find((p) => p.abbreviation === c.partyAbbreviation)?.name ||
      c.partyAbbreviation;

    const bio = `INEC Final List (Jan, 2027 Presidential Election) — SN ${c.serialNumber}. Presidential candidate for ${partyName} (${c.partyAbbreviation}). Age: ${c.age}, Gender: ${c.gender}, PWD: ${c.pwd}. Qualifications: ${c.qualifications}. Vice-Presidential running mate: ${c.runningMate} (Age: ${c.runningMateAge}, Gender: ${c.runningMateGender}, PWD: ${c.runningMatePwd}, Qualifications: ${c.runningMateQualifications}).${c.remarks ? ` Remarks: ${c.remarks}.` : ""}`;

    const campaignStatement = `Presidential ticket for ${partyName} (${c.partyAbbreviation}) with running mate ${c.runningMate}.`;

    await Candidate.findOneAndUpdate(
      { slug: c.slug },
      {
        $set: {
          fullName: c.fullName,
          slug: c.slug,
          image: c.image,
          bio,
          campaignStatement,
          partyId,
          position: "President",
          state: "Nigeria",
          constituency: "Presidential (National)",
          electionCycle: "2027 Presidential Election",
          status: "approved",
          verification: "unverified",
          featured: true,
          publishingSuspended: false,
          serialNumber: c.serialNumber,
          age: c.age,
          gender: c.gender,
          pwd: c.pwd,
          qualifications: c.qualifications,
          runningMate: c.runningMate,
          runningMateAge: c.runningMateAge,
          runningMateGender: c.runningMateGender,
          runningMatePwd: c.runningMatePwd,
          runningMateQualifications: c.runningMateQualifications,
          remarks: c.remarks || "",
        },
        $setOnInsert: {
          endorsementCount: 0,
          shareCount: 0,
          manifesto: "",
          socialLinks: {},
          campaignManagers: [],
        },
      },
      { upsert: true, new: true }
    );
  }

  console.log(`Upserted ${CANDIDATES.length} presidential candidates (unverified).`);
  console.log("Skipped SN 1 (Party A — Accord): blank entry marked COURT ORDER.");
  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("Seed error:", err);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
