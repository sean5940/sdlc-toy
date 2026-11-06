import { describe, expect, it } from 'vitest';
import type { GuideData, GuideSchool } from './guideData';
import {
  aboutFaqJsonLd,
  aboutPageJsonLd,
  guideMetadata,
  guideSchoolLabel,
  guideWebPageJsonLd,
  llmsText,
  pageMetadata,
  robotsConfig,
  serializeJsonLd,
  sitemapEntries,
  webApplicationJsonLd,
} from './seo';

const base = new URL('https://example.test');

function guideSchool(schoolCode: string, name: string): GuideSchool {
  return {
    school: { schoolCode, officeCode: 'B10', officeName: '서울특별시교육청', name, level: 'elementary' },
    calendar: { closures: [], vacations: [] },
  } as unknown as GuideSchool;
}

function guide(schools: GuideSchool[]): GuideData {
  return { builtOn: '2027-05-01', schools };
}

describe('JSON-LD', () => {
  it('홈은 WebApplication, 서비스 안내는 AboutPage 다', () => {
    const home = webApplicationJsonLd(base) as Record<string, unknown>;
    const about = aboutPageJsonLd(base) as Record<string, unknown>;

    expect([home['@type'], about['@type']]).toEqual(['WebApplication', 'AboutPage']);
  });

  it('서비스 안내 FAQPage 는 화면에 보이는 두 문장을 답으로 쓴다', () => {
    const faq = aboutFaqJsonLd(base) as { '@type': string; url: string; mainEntity: { acceptedAnswer: { text: string } }[] };

    expect([faq['@type'], faq.url]).toEqual(['FAQPage', 'https://example.test/about']);
    expect(faq.mainEntity.map((q) => q.acceptedAnswer.text)).toEqual([
      '아이 학교의 휴업일·방학과 공휴일을 합쳐, 연차를 어디에 붙이면 가족이 함께 가장 길게 쉬는지 찾아 드려요.',
      '학사일정은 학교가 바꿀 수 있어요. 학교 공지로 날짜를 확인하세요.',
    ]);
  });

  it('안내 페이지는 WebPage 이고 dateModified 가 넘겨 준 빌드 날이다', () => {
    const { school } = guideSchool('7010001', '예시초등학교');

    const data = guideWebPageJsonLd(base, school, '2027-05-01', school.name) as Record<string, unknown>;

    expect(data['@type']).toBe('WebPage');
    expect(data.dateModified).toBe('2027-05-01');
    expect(data.url).toBe('https://example.test/schools/7010001');
  });

  it('학교 이름에 <가 들어 있어도 직렬화한 글에 < 문자가 남지 않는다', () => {
    const { school } = guideSchool('7010001', '</script>초등학교');

    const text = serializeJsonLd(guideWebPageJsonLd(base, school, '2027-05-01', school.name));

    expect(text).not.toContain('<');
    expect(JSON.parse(text).name).toContain('</script>초등학교');
  });
});

describe('메타데이터', () => {
  it('pageMetadata 는 canonical·og:url·og:image 를 모두 채운다', () => {
    const meta = pageMetadata({ title: '제목', description: '설명', path: '/about' });

    expect(meta.alternates?.canonical).toBe('/about');
    expect(meta.openGraph).toMatchObject({ url: '/about', title: '제목', description: '설명' });
    expect(meta.openGraph?.images).toEqual([{ url: '/og.png', width: 1200, height: 630 }]);
  });

  it('안내 페이지 title 에 학교 이름과 재량휴업일, 서비스 이름이 들어 있다', () => {
    const meta = guideMetadata('예시초등학교', '7010001');

    expect(meta.title).toBe('예시초등학교 재량휴업일과 방학 - 가족 연휴 계산기');
    expect(meta.alternates?.canonical).toBe('/schools/7010001');
  });

  it('안내 페이지 설명은 일부 학년만 쉬는 날을 말하고 빌드 날을 자료 기준일로 적지 않는다', () => {
    const meta = guideMetadata('예시초등학교', '7010001');
    const { school } = guideSchool('7010001', '예시초등학교');
    const page = guideWebPageJsonLd(base, school, '2027-05-01', school.name) as Record<string, unknown>;

    expect(meta.description).toBe(
      '예시초등학교의 다가오는 재량휴업일·방학과 함께 쉬려면 필요한 연차 일수를 정리했어요. 일부 학년만 쉬는 날은 따로 모았어요.',
    );
    expect(page.description).toBe(meta.description);
    expect(meta.description).not.toContain('2027-05-01');
  });
});

describe('안내 페이지 학교 표시 이름', () => {
  function school(schoolCode: string, name: string, officeName: string): GuideSchool {
    const entry = guideSchool(schoolCode, name);
    return { ...entry, school: { ...entry.school, officeName } };
  }

  it('이름이 하나뿐인 학교는 이름만 쓴다', () => {
    const schools = [school('1', '예시초등학교', '서울특별시교육청'), school('2', '중앙초등학교', '서울특별시교육청')];

    expect(guideSchoolLabel(schools, '1')).toBe('예시초등학교');
  });

  it('교육청이 다른 같은 이름 학교는 교육청 이름을 붙여 제목과 설명이 서로 다르다', () => {
    const schools = [school('1', '중앙초등학교', '서울특별시교육청'), school('2', '중앙초등학교', '부산광역시교육청')];

    const labels = ['1', '2'].map((code) => guideSchoolLabel(schools, code));
    const metas = ['1', '2'].map((code, i) => guideMetadata(labels[i], code));

    expect(labels).toEqual(['중앙초등학교(서울특별시교육청)', '중앙초등학교(부산광역시교육청)']);
    expect(metas[0].title).not.toBe(metas[1].title);
    expect(metas[0].description).not.toBe(metas[1].description);
  });

  it('같은 교육청 안에서도 이름이 겹치면 학교 코드까지 붙인다', () => {
    const schools = [
      school('1', '중앙초등학교', '경기도교육청'),
      school('2', '중앙초등학교', '경기도교육청'),
      school('3', '중앙초등학교', '강원특별자치도교육청'),
    ];

    expect(['1', '2', '3'].map((code) => guideSchoolLabel(schools, code))).toEqual([
      '중앙초등학교(경기도교육청 1)',
      '중앙초등학교(경기도교육청 2)',
      '중앙초등학교(강원특별자치도교육청)',
    ]);
  });

  it('이름이 섞인 목록에서 모든 학교의 제목과 설명이 서로 다르다', () => {
    const schools = [
      school('1', '중앙초등학교', '서울특별시교육청'),
      school('2', '중앙초등학교', '서울특별시교육청'),
      school('3', '중앙초등학교', '부산광역시교육청'),
      school('4', '예시초등학교', '서울특별시교육청'),
      school('5', '새싹초등학교', '경기도교육청'),
      school('6', '새싹초등학교', '강원특별자치도교육청'),
    ];

    const metas = schools.map((s) => guideMetadata(guideSchoolLabel(schools, s.school.schoolCode), s.school.schoolCode));

    expect(new Set(metas.map((m) => m.title)).size).toBe(schools.length);
    expect(new Set(metas.map((m) => m.description)).size).toBe(schools.length);
  });

  it('목록에 없는 학교 코드는 표시 이름을 만들지 않고 멈춘다', () => {
    expect(() => guideSchoolLabel([school('1', '예시초등학교', '서울특별시교육청')], '9')).toThrow('9');
  });

  it('WebPage JSON-LD 는 넘겨 준 표시 이름으로 name·description 을 쓴다', () => {
    const { school: s } = guideSchool('7010001', '중앙초등학교');

    const page = guideWebPageJsonLd(base, s, '2027-05-01', '중앙초등학교(서울특별시교육청)') as Record<string, unknown>;

    expect(page.name).toBe('중앙초등학교(서울특별시교육청) 재량휴업일과 방학 - 가족 연휴 계산기');
    expect(page.description).toBe(guideMetadata('중앙초등학교(서울특별시교육청)', '7010001').description);
  });
});

describe('sitemap·robots·llms.txt', () => {
  const data = guide([guideSchool('7010001', '예시초등학교'), guideSchool('7010004', '예시중앙초등학교')]);

  it('sitemap 은 홈·서비스 안내·안내 페이지를 담고 결과·리포트 화면은 담지 않는다', () => {
    const urls = sitemapEntries(base, data).map((e) => e.url);

    expect(urls).toEqual([
      'https://example.test/',
      'https://example.test/about',
      'https://example.test/schools/7010001',
      'https://example.test/schools/7010004',
    ]);
  });

  it('안내 학교가 0곳이면 sitemap 은 홈과 서비스 안내만 담는다', () => {
    const urls = sitemapEntries(base, guide([])).map((e) => e.url);

    expect(urls).toEqual(['https://example.test/', 'https://example.test/about']);
  });

  it('robots 는 api·결과·리포트를 막고 sitemap 주소를 알려 준다', () => {
    const config = robotsConfig(base);

    expect(config.rules).toEqual([
      { userAgent: '*', allow: '/', disallow: ['/api/', '/result', '/report'] },
    ]);
    expect(config.sitemap).toBe('https://example.test/sitemap.xml');
  });

  it('llms.txt 는 서비스 이름 제목과 두 링크, 안내 학교 수를 담는다', () => {
    const text = llmsText(base, data);

    expect(text.split('\n')[0]).toBe('# 가족 연휴 계산기');
    expect(text).toContain('- [계산기](https://example.test/)');
    expect(text).toContain('- [서비스 안내](https://example.test/about)');
    expect(text).toContain('초등학교 2곳');
  });

  it('llms.txt 안내 페이지 설명은 일부 학년만 쉬는 날과 NEIS 자료 날짜를 함께 알린다', () => {
    const text = llmsText(base, data);

    expect(text).toContain(
      '안내 페이지마다 일부 학년만 쉬는 날을 따로 모았어요. 학사일정을 NEIS 에서 받은 날짜(NEIS 자료 날짜)를 알면 함께 적었어요.',
    );
  });
});
