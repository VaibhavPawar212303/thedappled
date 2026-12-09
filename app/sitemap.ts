import { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A transient DB error must not 500 the whole sitemap — that shows up in
  // Search Console as "couldn't fetch sitemap" and can stall indexing.
  const [blogs, books, courses] = await Promise.all([
    prisma.blog
      .findMany({
        where: { isPublished: true },
        select: { id: true, updatedAt: true },
      })
      .catch(() => []),
    prisma.book
      .findMany({
        where: { isPublished: true },
        select: {
          id: true,
          chapters: {
            where: { isPublished: true, isFree: true },
            select: { id: true, updatedAt: true },
          },
        },
      })
      .catch(() => []),
    prisma.course
      .findMany({
        where: { isPublished: true },
        select: {
          id: true,
          chapters: {
            where: { isPublished: true, isFree: true },
            select: { id: true, updatedAt: true },
          },
        },
      })
      .catch(() => []),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/blogs`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/books`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/testing`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/dsa`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/dsa/foundations/what-is-dsa`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/algorithms`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/coding-basics`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/tracing`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/neighbours-and-swaps`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/concatenation-of-array`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/shuffle-the-array`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/max-consecutive-ones`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/set-mismatch`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/reading-loops`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/techniques`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/comparing-solutions`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/dsa/foundations/growth-rates`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/ui-automation`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/framework-setup`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/page-objects`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/cross-browser`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/manual`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/testing/automation`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/testing/automation/playwright`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/testing/automation/cypress`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/testing/mobile`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/mobile/appium-basics`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/mobile/app-setup`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/annotations`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/annotations-advanced`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/fixtures-advanced`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/parallel-runs`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/parameterize`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/timeouts`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/global-setup`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/allure-reports`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/manual-testing/fundamentals`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/manual-testing/test-design`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/manual-testing/test-cases`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/testing/manual-testing/exploratory`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/course`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${SITE_URL}/blogs/${blog.id}`,
    lastModified: blog.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  // Only free chapters are publicly reachable without an account/purchase
  // (locked chapters redirect anonymous visitors to /sign-in), so those are
  // the only ones worth pointing crawlers at.
  const bookChapterRoutes: MetadataRoute.Sitemap = books.flatMap((book) =>
    book.chapters.map((chapter) => ({
      url: `${SITE_URL}/books/${book.id}/chapters/${chapter.id}`,
      lastModified: chapter.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  const courseChapterRoutes: MetadataRoute.Sitemap = courses.flatMap((course) =>
    course.chapters.map((chapter) => ({
      url: `${SITE_URL}/course/${course.id}/chapters/${chapter.id}`,
      lastModified: chapter.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  return [...staticRoutes, ...blogRoutes, ...bookChapterRoutes, ...courseChapterRoutes];
}
