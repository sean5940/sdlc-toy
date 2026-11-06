import type { Metadata, MetadataRoute } from 'next';
import type { IsoDate } from '../core/calendarDate';
import type { School } from '../core/school';
import type { GuideData, GuideSchool } from './guideData';

export const serviceName = '가족 연휴 계산기';
export const homeDescription =
  '아이 학교의 휴업일·방학과 공휴일을 합쳐 연차를 어디에 붙이면 가족이 함께 가장 길게 쉬는지 찾아 드려요.';
export const aboutDescription =
  '가족 연휴 계산기가 하는 일과 분석 쿠키 선택을 안내해요. 학사일정은 학교가 바꿀 수 있어요.';

const ogImage = { url: '/og.png', width: 1200, height: 630 };

export function absoluteUrl(base: URL, path: string): string {
  return new URL(path, base).toString();
}

export function pageMetadata(input: { title: string; description: string; path: string }): Metadata {
  const { title, description, path } = input;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: serviceName,
      locale: 'ko_KR',
      type: 'website',
      images: [ogImage],
    },
  };
}

// 빌드 날은 설명에 넣지 않는다. 본문 도장은 NEIS 자료 날짜를 보여 주므로 둘이 다르면 검색 결과와 본문이 어긋난다.
// 빌드 날은 WebPage dateModified 에만 둔다(ADR-0007 2절 부연 15).
export function guideDescription(schoolName: string): string {
  return `${schoolName}의 다가오는 재량휴업일·방학과 함께 쉬려면 필요한 연차 일수를 정리했어요. 일부 학년만 쉬는 날은 따로 모았어요.`;
}

// 이름이 같은 학교가 여럿이면 안내 페이지 제목·설명이 같아져 검색 엔진이 중복 페이지로 본다.
// 운영 빌드에서 1023쪽이 겹쳐 S6 SEO 검사가 막혔다(2026-11-06). 겹치는 이름에만 교육청 이름을 붙이고
// 같은 교육청 안에서도 겹치면 학교 코드까지 붙인다. 이름이 하나뿐인 학교는 그대로 둔다.
// 학교마다 generateMetadata 가 불리므로 같은 목록(loadGuideData 캐시)에 대해 한 번만 계산한다.
const labelCache = new WeakMap<readonly GuideSchool[], Map<string, string>>();

function schoolLabels(entries: readonly GuideSchool[]): Map<string, string> {
  const cached = labelCache.get(entries);
  if (cached) return cached;
  const byName = new Map<string, School[]>();
  for (const { school: s } of entries) {
    const group = byName.get(s.name);
    if (group) group.push(s);
    else byName.set(s.name, [s]);
  }
  const labels = new Map<string, string>();
  for (const [name, group] of byName) {
    if (group.length === 1) {
      labels.set(group[0].schoolCode, name);
      continue;
    }
    const perOffice = new Map<string, number>();
    for (const s of group) perOffice.set(s.officeName, (perOffice.get(s.officeName) ?? 0) + 1);
    for (const s of group) {
      const suffix = perOffice.get(s.officeName) === 1 ? s.officeName : `${s.officeName} ${s.schoolCode}`;
      labels.set(s.schoolCode, `${name}(${suffix})`);
    }
  }
  labelCache.set(entries, labels);
  return labels;
}

export function guideSchoolLabel(entries: readonly GuideSchool[], schoolCode: string): string {
  const label = schoolLabels(entries).get(schoolCode);
  if (label === undefined) throw new Error(`안내 학교 목록에 없는 학교 코드입니다: ${schoolCode}`);
  return label;
}

export function guideMetadata(schoolName: string, schoolCode: string): Metadata {
  return pageMetadata({
    title: `${schoolName} 재량휴업일과 방학 - ${serviceName}`,
    description: guideDescription(schoolName),
    path: `/schools/${schoolCode}`,
  });
}

export function webApplicationJsonLd(base: URL): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: serviceName,
    url: absoluteUrl(base, '/'),
    description: homeDescription,
    inLanguage: 'ko',
    applicationCategory: 'LifestyleApplication',
  };
}

// 서비스 안내 화면에 보이는 문장만 질문-답으로 옮긴다. 검색 엔진은 FAQ 답이 화면에 보이기를 요구한다.
// S6 SEO 정적 검사가 FAQPage 를 한 페이지 이상 요구해 운영 배포가 막혔다(2026-10-31).
export const aboutFaq: readonly { question: string; answer: string }[] = [
  {
    question: `${serviceName}는 무엇을 찾아 주나요?`,
    answer: '아이 학교의 휴업일·방학과 공휴일을 합쳐, 연차를 어디에 붙이면 가족이 함께 가장 길게 쉬는지 찾아 드려요.',
  },
  {
    question: '계산에 쓴 학사일정 날짜는 확정인가요?',
    answer: '학사일정은 학교가 바꿀 수 있어요. 학교 공지로 날짜를 확인하세요.',
  },
];

export function aboutFaqJsonLd(base: URL): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: absoluteUrl(base, '/about'),
    inLanguage: 'ko',
    mainEntity: aboutFaq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function aboutPageJsonLd(base: URL): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: `서비스 안내 - ${serviceName}`,
    url: absoluteUrl(base, '/about'),
    description: aboutDescription,
    inLanguage: 'ko',
  };
}

export function guideWebPageJsonLd(
  base: URL,
  school: School,
  builtOn: IsoDate,
  label: string = school.name,
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${label} 재량휴업일과 방학 - ${serviceName}`,
    url: absoluteUrl(base, `/schools/${school.schoolCode}`),
    description: guideDescription(label),
    inLanguage: 'ko',
    dateModified: builtOn,
  };
}

export function sitemapEntries(base: URL, guide: GuideData): { url: string }[] {
  return [
    '/',
    '/about',
    ...guide.schools.map((s) => `/schools/${s.school.schoolCode}`),
  ].map((path) => ({ url: absoluteUrl(base, path) }));
}

export function robotsConfig(base: URL): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/result', '/report'] }],
    sitemap: absoluteUrl(base, '/sitemap.xml'),
  };
}

export function llmsText(base: URL, guide: GuideData): string {
  return [
    `# ${serviceName}`,
    '',
    `> ${homeDescription}`,
    '',
    `- [계산기](${absoluteUrl(base, '/')})`,
    `- [서비스 안내](${absoluteUrl(base, '/about')})`,
    '',
    `초등학교 ${guide.schools.length}곳의 재량휴업일·방학과 함께 쉬려면 필요한 연차를 ${absoluteUrl(base, '/schools/')}학교코드 주소에 정리했어요.`,
    '안내 페이지마다 일부 학년만 쉬는 날을 따로 모았어요. 학사일정을 NEIS 에서 받은 날짜(NEIS 자료 날짜)를 알면 함께 적었어요.',
    '',
  ].join('\n');
}

// JSON 안의 `<` 를 이스케이프해 문자열 값에 든 `</script>` 가 태그를 닫지 못하게 한다.
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
