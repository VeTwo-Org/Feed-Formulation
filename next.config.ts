import path from 'node:path';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.resolve(process.cwd()),
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  typescript: {
    // Ignore TypeScript errors during development
    ignoreBuildErrors: true,
  },
  // cacheComponents: true,
};

export default nextConfig;
