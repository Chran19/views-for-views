import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL = "https://kaizer.page";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/test/'],
    },
    sitemap: 'https://kaizer.page/sitemap.xml',
  }
}
