import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  poweredByHeader: false,
  // packages/ui ships TypeScript source; Next compiles it.
  transpilePackages: ['@shimanto/ui'],
  images: {
    formats: ['image/avif', 'image/webp'],
    // YouTube thumbnails for the click-to-play music videos on /creative.
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }],
  },
  // The notes section was renamed from /writing to /blog.
  async redirects() {
    return [
      { source: '/writing', destination: '/blog', permanent: true },
      { source: '/writing/:slug', destination: '/blog/:slug', permanent: true },
      // The Wall of Wins page was removed.
      { source: '/wins', destination: '/about', permanent: true },
      // The Bangla Content OS pages moved under /content-os; old links and ads keep working.
      { source: '/bn/content-os', destination: '/content-os/bn', permanent: true },
      { source: '/bn/content-os/:path*', destination: '/content-os/bn/:path*', permanent: true },
      // The API sends Bangla buyers to /bn/checkout…, which has no page of its own: keep the
      // query (order, session) and show the one checkout.
      { source: '/bn/checkout', destination: '/checkout', permanent: false },
      { source: '/bn/checkout/:path*', destination: '/checkout/:path*', permanent: false },
      // The ClientOS lifetime-deal page moved from /clientos/bd/v2 to /clientos/bd; ads keep working.
      { source: '/clientos/bd/v2', destination: '/clientos/bd', permanent: false },
      // The link-in-bio page moved from /links to /bio; links already in bios keep working.
      { source: '/links', destination: '/bio', permanent: true },
    ];
  },
};

export default nextConfig;
