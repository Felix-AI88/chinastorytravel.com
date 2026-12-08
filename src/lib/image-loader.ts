// next/image loader for the static export: serves pre-generated WebP variants (scripts/optimize-images.mjs).
const WIDTHS = [96, 384, 640, 1080, 1600, 2048];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const m = src.match(/^\/images\/([^/]+)\.(jpe?g|png)$/i);
  if (!m) return src;
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  return `/images/_w/${w}/${m[1]}.webp`;
}
