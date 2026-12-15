import type { MetadataRoute } from "next";
import { articles } from "@/content/site";
import { SITE_URL } from "@/content/schema";

/**
 * Every indexable URL.
 *
 * Articles carry their own publication date as `lastModified` rather than
 * "now" — a sitemap that claims every page changed today is a sitemap crawlers
 * learn to distrust.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const articleEntries = articles.map((article) => ({
    url: `${SITE_URL}/insights/${article.slug}`,
    lastModified: new Date(article.date),
    changeFrequency: "yearly" as const,
    priority: 0.6,
    ...(article.image ? { images: [`${SITE_URL}${article.image}`] } : {}),
  }));

  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: [`${SITE_URL}/images/facility.jpeg`],
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      /**
       * The Insights index moved here from the homepage, so this is the hub
       * every article links back up to — it has to be crawlable in its own
       * right, not reachable only through the nav.
       */
      url: `${SITE_URL}/media`,
      lastModified: articleEntries.length
        ? new Date(
            Math.max(...articles.map((a) => new Date(a.date).getTime())),
          )
        : new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...articleEntries,
  ];
}
