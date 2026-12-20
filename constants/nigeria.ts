import statesData from "@/assets/states.json";
import partiesData from "@/assets/parties.json";

export interface StateEntry {
  state: string;
  alias: string;
  lgas: string[];
}

export const NIGERIAN_STATES: StateEntry[] = statesData as StateEntry[];

export const NIGERIAN_STATE_NAMES: string[] = NIGERIAN_STATES.map((s) => s.state).sort((a, b) =>
  a.localeCompare(b)
);

export const POLITICAL_PARTIES_DEFAULT: Array<{
  abbreviation: string;
  name: string;
}> = [
  { abbreviation: "A", name: "Accord" },
  { abbreviation: "AA", name: "Action Alliance" },
  { abbreviation: "AAC", name: "African Action Congress" },
  { abbreviation: "ADC", name: "African Democratic Congress" },
  { abbreviation: "ADP", name: "Action Democratic Party" },
  { abbreviation: "APC", name: "All Progressives Congress" },
  { abbreviation: "APGA", name: "All Progressives Grand Alliance" },
  { abbreviation: "APM", name: "Allied Peoples Movement" },
  { abbreviation: "APP", name: "Action Peoples Party" },
  { abbreviation: "BP", name: "Boot Party" },
  { abbreviation: "LP", name: "Labour Party" },
  { abbreviation: "NNPP", name: "New Nigeria Peoples Party" },
  { abbreviation: "NRM", name: "National Rescue Movement" },
  { abbreviation: "PDP", name: "Peoples Democratic Party" },
  { abbreviation: "PRP", name: "Peoples Redemption Party" },
  { abbreviation: "SDP", name: "Social Democratic Party" },
  { abbreviation: "YPP", name: "Young Progressives Party" },
  { abbreviation: "ZLP", name: "Zenith Labour Party" },
  ...partiesData
    .filter(
      (abbr) =>
        ![
          "A",
          "AA",
          "AAC",
          "ADC",
          "ADP",
          "APC",
          "APGA",
          "APM",
          "APP",
          "BP",
          "LP",
          "NNPP",
          "NRM",
          "PDP",
          "PRP",
          "SDP",
          "YPP",
          "ZLP",
        ].includes(abbr)
    )
    .map((abbr) => ({ abbreviation: abbr, name: abbr })),
];

export const POLITICAL_POSITIONS = [
  "President",
  "Governor",
  "Senator",
  "House of Representatives",
  "State House of Assembly",
  "Local Government Chairman",
  "Councillor",
] as const;

export const DEFAULT_ELECTION_CYCLES = [
  { name: "2027 General Elections", year: 2027, isActive: true },
  { name: "2026 Off-Cycle Governorship", year: 2026, isActive: true },
  { name: "2028 Local Government Elections", year: 2028, isActive: false },
] as const;

export const SHARE_CHANNELS = [
  { id: "whatsapp", label: "WhatsApp" },
  { id: "x", label: "X (Twitter)" },
  { id: "facebook", label: "Facebook" },
  { id: "telegram", label: "Telegram" },
  { id: "copy_link", label: "Copy Link" },
] as const;

export const OFFICIAL_ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || "admin@campaignner.com";
export const OFFICIAL_SUPPORT_EMAIL =
  process.env.SUPPORT_EMAIL || "support@campaignner.com";
