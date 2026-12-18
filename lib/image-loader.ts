/**
 * next/image loader for Cloudinary files: Cloudinary resizes and picks the best format and quality
 * (f_auto,q_auto) so the Next.js server does no image work for uploaded media.
 */
export function cloudinaryLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  if (src.startsWith("https://res.cloudinary.com/") && src.includes("/upload/")) {
    return src.replace("/upload/", `/upload/f_auto,q_${quality ?? "auto"},c_limit,w_${width}/`);
  }
  return src;
}

export function isCloudinaryUrl(url: string): boolean {
  return url.startsWith("https://res.cloudinary.com/");
}
