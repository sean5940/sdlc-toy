import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  // 안내 데이터 파일 cache 를 쓰기 전에 페이지를 그리기 시작한 worker 가 서버 응답을 기다려도 멈추지 않게 늘린다.
  staticPageGenerationTimeout: 600,
  env: {
    GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '',
  },
};

export default nextConfig;
