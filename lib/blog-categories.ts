export const BLOG_CATEGORIES = ["Réglementation", "Terrain", "Trésorerie"] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];