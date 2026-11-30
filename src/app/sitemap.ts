import type { MetadataRoute } from "next";
import { campaign } from "@/lib/data/seed";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonidapaths.vercel.app";
  const urls: MetadataRoute.Sitemap = [];
  for (const locale of ["pt", "en"]) {
    const staticPaths = ["", "/capitulos", "/mapa", "/finais", "/simulador", "/comparador", "/comunidade", "/busca", "/termos", "/privacidade"];
    for (const p of staticPaths) urls.push({ url: `${base}/${locale}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 });
    for (const c of campaign.chapters) urls.push({ url: `${base}/${locale}/capitulo/${c.slug}`, changeFrequency: "weekly", priority: 0.8 });
    for (const m of campaign.missions) urls.push({ url: `${base}/${locale}/missao/${m.slug}`, changeFrequency: "weekly", priority: 0.6 });
    for (const e of campaign.endings) urls.push({ url: `${base}/${locale}/final/${e.slug}`, changeFrequency: "weekly", priority: 0.6 });
  }
  return urls;
}
