import path from 'node:path';

import type { NextConfig } from 'next';

const FORMULATION_SPECIES = [
  'Horse',
  'Dairy',
  'Beef',
  'Sheep',
  'Goat',
  'Poultry-Layer',
  'Poultry-Broiler',
  'Rabbit',
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      ...FORMULATION_SPECIES.flatMap((species) => [
        {
          source: `/${species}/formulation`,
          destination: `/formulation/${species}/studio`,
          permanent: true,
        },
        {
          source: `/${species}/formulation/start`,
          destination: `/formulation/${species}/studio`,
          permanent: true,
        },
      ]),
      {
        source: '/formulation/:species',
        destination: '/formulation/:species/studio',
        permanent: true,
      },
    ];
  },
  outputFileTracingRoot: path.resolve(process.cwd()),
  turbopack: {
    root: path.resolve(process.cwd()),
  },
  typescript: {
    // Ignore TypeScript errors during development
    ignoreBuildErrors: true,
  },
  // The HiGHS native addon must be loaded by Node, not bundled by Turbopack.
  serverExternalPackages: ['highs', '@vetwo/feed-core/formulation'],
  // cacheComponents: true,
};

export default nextConfig;
