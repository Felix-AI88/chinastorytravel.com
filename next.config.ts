import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920],
    remotePatterns: process.env.NEXT_PUBLIC_MEDIA_HOST
      ? [{ protocol: "https", hostname: process.env.NEXT_PUBLIC_MEDIA_HOST }]
      : [],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/lp/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  // 301 redirects from the legacy static site (code-managed).
  // Editors can add more redirects in Admin > SEO > Redirects (served with 308 by the catch-all route).
  async redirects() {
    return [
      { source: "/index.html", destination: "/", statusCode: 301 },
      { source: "/routes.html", destination: "/china-tours", statusCode: 301 },
      { source: "/route.html", destination: "/china-tours", statusCode: 301 },
      { source: "/about.html", destination: "/about", statusCode: 301 },
      { source: "/contact.html", destination: "/contact", statusCode: 301 },
      { source: "/tours", destination: "/china-tours", statusCode: 301 },
      { source: "/tours/:slug", destination: "/china-tours/:slug", statusCode: 301 },
      { source: "/guide/:slug", destination: "/travel-guide/:slug", statusCode: 301 },
    ];
  },
};

export default nextConfig;
