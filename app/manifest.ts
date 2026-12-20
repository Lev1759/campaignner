import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Campaignner",
    short_name: "Campaignner",
    description:
      "Endorse. Share. Recommend. Public political endorsement and peer-to-peer recommendation platform.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0266FC",
    icons: [
      {
        src: "/assets/aistudio/Campaignner-logo-main_39b6fb8b.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
