import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { source } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = source.generateParams().map(({ slug }) => ({
    url: `${site.url}/docs${slug?.length ? `/${slug.join("/")}` : ""}`,
    changeFrequency: "weekly" as const,
    priority: slug?.length ? 0.7 : 1,
  }));

  return [
    { url: `${site.url}/docs`, changeFrequency: "weekly", priority: 1 },
    ...docs.filter((entry) => entry.url !== `${site.url}/docs`),
  ];
}
