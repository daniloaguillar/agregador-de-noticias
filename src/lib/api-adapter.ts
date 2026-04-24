import { PrismaNoticia } from "./prisma-types";
import { Article } from "./types";
import { formatDistanceToNow } from "./utils";
import crypto from "crypto";

function makeSigla(name: string): string {
  const words = name.split(/\s+/);
  if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

const CATEGORY_MAP: Record<string, string> = {
  technology: "tecnologia",
  science: "ciencia",
  health: "saude",
  business: "economia",
  sports: "esportes",
  entertainment: "cultura",
  politics: "politica",
  world: "internacional",
  environment: "meio-ambiente",
};

export function articleToPrisma(article: Article, index: number): PrismaNoticia {
  const sourceId = article.source.id ?? crypto.createHash("md5").update(article.source.name).digest("hex").slice(0, 8);
  const score = Math.round(article.credibility.score * 100);
  const categoria = CATEGORY_MAP[article.category] ?? article.category;

  return {
    id: article.id,
    categoria,
    titulo: article.title,
    subtitulo: article.description ?? undefined,
    autor: article.author ?? article.source.name,
    data: formatDistanceToNow(article.publishedAt),
    leitura: `${Math.max(2, Math.ceil((article.content?.length ?? 600) / 1000))} min`,
    destaque: index === 0,
    corpo: article.content
      ? [article.content.replace(/\[\+\d+ chars\]$/, "").trim()]
      : undefined,
    fontes: [sourceId],
    score,
    url: article.url,
    claims: undefined,
    divergencia: null,
  };
}

export function injectSourceIntoFontes(
  prismaFontes: Record<string, { nome: string; sigla: string; score: number; tipo: string }>,
  articles: Article[]
) {
  for (const a of articles) {
    const id = a.source.id ?? crypto.createHash("md5").update(a.source.name).digest("hex").slice(0, 8);
    if (!prismaFontes[id]) {
      prismaFontes[id] = {
        nome: a.source.name,
        sigla: makeSigla(a.source.name),
        score: Math.round(a.credibility.score * 100),
        tipo: a.credibility.sourceTier === "tier1" ? "Agência internacional" : "Portal de notícias",
      };
    }
  }
}
