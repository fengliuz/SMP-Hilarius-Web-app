import type { MetadataRoute } from "next";
import { getPublishedCourses } from "@/lib/courses";

export const dynamic = "force-dynamic";

const BASE_URL = "https://hilarius.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${BASE_URL}/materi`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  try {
    const courses = await getPublishedCourses();
    const courseRoutes: MetadataRoute.Sitemap = courses.map((course) => ({
      url: `${BASE_URL}/materi/${course.slug}`,
      lastModified: course.updatedAt ? new Date(course.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
    return [...staticRoutes, ...courseRoutes];
  } catch {
    return staticRoutes;
  }
}
