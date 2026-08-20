import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getAllVehicles } from "@/lib/vehicles/queries";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/collection`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/vendre`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${site.url}/recherche-personnalisee`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${site.url}/la-maison`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/credits`, lastModified: now, changeFrequency: "yearly", priority: 0.1 },
    {
      url: `${site.url}/mentions-legales`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.1,
    },
    {
      url: `${site.url}/confidentialite`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.1,
    },
  ];

  // Les fiches de démonstration ne sont pas soumises aux moteurs.
  const vehiclePages: MetadataRoute.Sitemap = getAllVehicles()
    .filter((v) => !v.demo)
    .map((v) => ({
      url: `${site.url}/collection/${v.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  return [...staticPages, ...vehiclePages];
}
