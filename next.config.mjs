/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  serverExternalPackages: [
    'playwright',
    'playwright-core',
    '@axe-core/playwright',
    'mongoose',
  ],
};

export default nextConfig;
