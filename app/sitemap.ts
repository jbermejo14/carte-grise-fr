import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';
import { DEPARTEMENTS, REGIONS } from '@/lib/carte-grise';
import { GUIDES } from '@/lib/guides';

export const dynamic = 'force-static';

const SITEMAP_LAST_MODIFIED = new Date('2026-12-13T00:00:00Z');

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = SITEMAP_LAST_MODIFIED;

  const regionRoutes: MetadataRoute.Sitemap = REGIONS.map((region) => ({
    url: absoluteUrl(`/region/${region.slug}`),
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const departementRoutes: MetadataRoute.Sitemap = DEPARTEMENTS.map((dept) => ({
    url: absoluteUrl(`/departement/${dept.code}`),
    lastModified,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const guideRoutes: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
    url: absoluteUrl(`/guide/${guide.slug}`),
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    {
      url: absoluteUrl('/'),
      lastModified,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...regionRoutes,
    ...departementRoutes,
    ...guideRoutes,
  ];
}
