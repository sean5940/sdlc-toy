import { siteUrl } from '../../src/build/apiOrigin';
import { loadGuideData } from '../../src/build/guideData';
import { llmsText } from '../../src/build/seo';

export const dynamic = 'force-static';

export async function GET(): Promise<Response> {
  const body = llmsText(siteUrl(), await loadGuideData());
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
