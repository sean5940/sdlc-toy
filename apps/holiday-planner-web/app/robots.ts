import type { MetadataRoute } from 'next';
import { siteUrl } from '../src/build/apiOrigin';
import { robotsConfig } from '../src/build/seo';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return robotsConfig(siteUrl());
}
