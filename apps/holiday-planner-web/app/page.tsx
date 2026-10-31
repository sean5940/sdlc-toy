import type { Metadata } from 'next';
import { siteUrl } from '../src/build/apiOrigin';
import { homeDescription, pageMetadata, serviceName, webApplicationJsonLd } from '../src/build/seo';
import { HomeIntro } from '../src/ui/HomeIntro';
import { JsonLd } from '../src/ui/JsonLd';
import { SchoolSearchScreen } from '../src/ui/screens';

export const metadata: Metadata = pageMetadata({ title: serviceName, description: homeDescription, path: '/' });

export default function HomePage() {
  return (
    <>
      <JsonLd data={webApplicationJsonLd(siteUrl())} />
      <SchoolSearchScreen />
      <HomeIntro />
    </>
  );
}
