export type SocialId = "tiktok" | "instagram" | "youtube" | "linkedin";

export type SocialLink = {
  id: SocialId;
  label: string;
  href: string;
};

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "tiktok",
    label: "TikTok",
    href: "#", // À remplacer par l'URL réelle
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "#", // À remplacer par l'URL réelle
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "#", // À remplacer par l'URL réelle
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "#", // À remplacer par l'URL réelle
  },
];