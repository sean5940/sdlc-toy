import type { MetadataRoute } from 'next';
import { siteUrl } from '../src/build/apiOrigin';
import { loadGuideData } from '../src/build/guideData';
import { sitemapEntries } from '../src/build/seo';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(siteUrl(), await loadGuideData());
}
