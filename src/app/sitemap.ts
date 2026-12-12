import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      videos: [
        {
          title: "Play4All Arena — Badminton, Pickleball & Table Tennis",
          thumbnail_loc: `${site.url}/images/posters/homepage-desktop.webp`,
          description: site.description,
          content_loc: `${site.url}/videos/homepage-desktop.mp4`,
        },
      ],
    },
  ];
}
