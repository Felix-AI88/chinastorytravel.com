import type { NextConfig } from "next";

// Static export: `npm run build` writes a plain HTML/CSS/JS site to ./out that any static host can serve
// (Cloudflare Pages, Netlify, S3, Nginx…). Redirects and security headers for Cloudflare Pages live in
// public/_redirects and public/_headers.
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 1080, 1600, 2048],
    imageSizes: [96, 384],
  },
};

export default nextConfig;
