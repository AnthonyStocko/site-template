// robots.txt : tout est ouvert aux robots, avec l'adresse de sitemap.xml (SITE_URL + BASE_PATH).
import { lien } from "../lib/lien.mjs";

export function GET({ site }) {
  const sitemap = new URL(lien("sitemap.xml"), site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
