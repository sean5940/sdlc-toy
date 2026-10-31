import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: false,
  images: { unoptimized: true },
  env: {
    GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID ?? '',
  },
};

export default nextConfig;
