import type { NextConfig } from "next";

// Next's own inline scripts and styled attributes need 'unsafe-inline'; everything
// else is locked to this origin. Images and Discord media come from many https hosts.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // The dev server needs eval and websockets; production gets the full policy.
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }]
    : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Pages share what they read from Discord. Several build processes would each read it again.
  experimental: { cpus: 1 },
  // The company share card reads its font and brand art from disk at render time;
  // tracing does not find them, so ship them with the function explicitly.
  outputFileTracingIncludes: {
    "/company/**": [
      "./app/company/[[]slug]/Inter-Medium.ttf",
      "./public/hifi/hero/logo.svg",
      "./public/hifi/hero/globe.svg",
      "./public/tech-startups.png",
    ],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.imgur.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "www.google.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Platform aliases (techstartups-website.vercel.app, workers.dev, previews) serve the
      // same pages; only the www host may be indexed.
      {
        source: "/:path*",
        missing: [{ type: "host", value: "www.techstartups.gg" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async redirects() {
    return [
      // One public host. Vercel's domain setting may redirect first; this covers any host
      // that serves the app on the bare domain (Cloudflare, or Vercel without that setting).
      {
        source: "/:path*",
        has: [{ type: "host", value: "techstartups.gg" }],
        destination: "https://www.techstartups.gg/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
