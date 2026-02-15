import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const IMAGEKIT_BASE_URL = "https://ik.imagekit.io/4flx7vh01i";

export function withImageKitUrl(url: string) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname === "ik.imagekit.io") return url;
      const pathWithQuery = `${parsed.pathname}${parsed.search}`.replace(/^\/+/, "");
      return `${IMAGEKIT_BASE_URL}/${pathWithQuery}`;
    } catch {
      return url;
    }
  }
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("ik.imagekit.io/")) return `https://${url}`;
  if (url.startsWith("imagekit.io/")) return `https://${url}`;
  if (url.startsWith("/4flx7vh01i/")) return `https://ik.imagekit.io${url}`;
  if (url.startsWith("4flx7vh01i/")) return `https://ik.imagekit.io/${url}`;
  return `${IMAGEKIT_BASE_URL}/${url.replace(/^\/+/, "")}`;
}
