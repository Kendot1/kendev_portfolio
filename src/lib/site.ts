const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "http://localhost:3000");
const parsedUrl = new URL(configuredUrl);
if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("NEXT_PUBLIC_SITE_URL must use http or https.");
export const siteOrigin = parsedUrl.origin;
export const isPublicSite = !["localhost", "127.0.0.1", "[::1]"].includes(parsedUrl.hostname);
