import { tools } from "@/lib/tools";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL = "https://toolpilot.site";

export default function sitemap(): MetadataRoute.Sitemap {
  const toolPages = tools.map((tool) => ({
    url: `${BASE_URL}/${tool.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    ...toolPages,
  ];
}
