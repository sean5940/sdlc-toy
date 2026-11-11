import type { Metadata } from 'next';
import { siteUrl } from '../../src/build/apiOrigin';
import { aboutDescription, aboutFaqJsonLd, aboutPageJsonLd, pageMetadata, serviceName } from '../../src/build/seo';
import { JsonLd } from '../../src/ui/JsonLd';
import { AboutScreen } from '../../src/ui/screens';

export const metadata: Metadata = pageMetadata({
  title: `서비스 안내 - ${serviceName}`,
  description: aboutDescription,
  path: '/about',
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutPageJsonLd(siteUrl())} />
      <JsonLd data={aboutFaqJsonLd(siteUrl())} />
      <AboutScreen />
    </>
  );
}
