import { tools } from "@/lib/tools";
import { WORLD_COUNTRIES } from "@/modules/geography/data/worldCountries";
import { US_STATES } from "@/modules/geography/data/usStates";
import { INDIA_STATES } from "@/modules/geography/data/indiaStates";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://kaizer.page";

  const sitemapEntries: MetadataRoute.Sitemap = tools.map((tool) => ({
    url: `${baseUrl}/${tool.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Add homepage
  sitemapEntries.unshift({
    url: baseUrl,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 1.0,
  });

  // Add Geography Hub & Game Modes
  const geoHubs = [
    "/geography",
    "/countries",
    "/us-states",
    "/india-states",
    "/games/name-all",
    "/games/guess-country",
    "/games/find-country",
    "/games/country-shape-quiz",
    "/games/us-state-quiz",
    "/games/india-state-quiz",
    "/games/daily-geography",
    "/games/speed-geography",
  ];

  geoHubs.forEach((path) => {
    sitemapEntries.push({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    });
  });

  // Add all country dynamic pages
  WORLD_COUNTRIES.forEach((c) => {
    sitemapEntries.push({
      url: `${baseUrl}/countries/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  });

  // Add all US state dynamic pages
  US_STATES.forEach((s) => {
    sitemapEntries.push({
      url: `${baseUrl}/us-states/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  });

  // Add all India state dynamic pages
  INDIA_STATES.forEach((s) => {
    sitemapEntries.push({
      url: `${baseUrl}/india-states/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  });

  // Add E-E-A-T Pages
  ["/about", "/contact", "/privacy-policy", "/terms-of-service"].forEach((page) => {
    sitemapEntries.push({
      url: `${baseUrl}${page}`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    });
  });

  return sitemapEntries;
}
