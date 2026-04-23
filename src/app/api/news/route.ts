import { NextRequest, NextResponse } from "next/server";
import { Category, NewsApiArticle, Article } from "@/lib/types";
import { CATEGORY_MAP } from "@/lib/categories";
import { getSourceInfo, getCredibilityLevel, getCredibilityLabel } from "@/lib/sources";
import crypto from "crypto";

const NEWS_API_KEY = process.env.NEWS_API_KEY;
const GUARDIAN_API_KEY = process.env.GUARDIAN_API_KEY;

function buildCredibility(article: NewsApiArticle, category: Category) {
  const sourceInfo =
    getSourceInfo(article.source.id ?? "") ??
    getSourceInfo(article.url);

  const score = sourceInfo?.credibilityScore ?? 0;
  const level = sourceInfo ? getCredibilityLevel(score) : "unknown";
  const label = getCredibilityLabel(level);
  const tier = sourceInfo?.tier ?? "unknown";

  return { score, level, label, sourceTier: tier } as const;
}

async function fetchFromNewsApi(category: Category): Promise<Article[]> {
  if (!NEWS_API_KEY) return [];

  const config = CATEGORY_MAP.get(category);
  if (!config) return [];

  const sources = config.trustedSources.join(",");
  const endpoint = `https://newsapi.org/v2/top-headlines?sources=${sources}&pageSize=20&apiKey=${NEWS_API_KEY}`;

  try {
    const res = await fetch(endpoint, {
      next: { revalidate: 900 }, // 15-min cache
    });
    if (!res.ok) return [];

    const data = await res.json();
    if (data.status !== "ok") return [];

    return (data.articles as NewsApiArticle[])
      .filter((a) => a.title && a.title !== "[Removed]")
      .map((a) => ({
        id: crypto.createHash("md5").update(a.url).digest("hex"),
        title: a.title,
        description: a.description,
        url: a.url,
        urlToImage: a.urlToImage,
        publishedAt: a.publishedAt,
        source: a.source,
        author: a.author,
        content: a.content,
        category,
        credibility: buildCredibility(a, category),
      }));
  } catch {
    return [];
  }
}

async function fetchFromGuardian(category: Category): Promise<Article[]> {
  if (!GUARDIAN_API_KEY) return [];

  const sectionMap: Partial<Record<Category, string>> = {
    technology: "technology",
    science: "science",
    health: "lifeandstyle",
    business: "business",
    sports: "sport",
    entertainment: "culture",
    politics: "politics",
    world: "world",
    environment: "environment",
  };

  const section = sectionMap[category];
  if (!section) return [];

  const endpoint = `https://content.guardianapis.com/search?section=${section}&show-fields=thumbnail,trailText,byline&page-size=20&api-key=${GUARDIAN_API_KEY}`;

  try {
    const res = await fetch(endpoint, { next: { revalidate: 900 } });
    if (!res.ok) return [];

    const data = await res.json();
    if (data.response?.status !== "ok") return [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return data.response.results.map((item: any) => ({
      id: crypto.createHash("md5").update(item.id).digest("hex"),
      title: item.webTitle,
      description: item.fields?.trailText ?? null,
      url: item.webUrl,
      urlToImage: item.fields?.thumbnail ?? null,
      publishedAt: item.webPublicationDate,
      source: { id: "the-guardian-uk", name: "The Guardian" },
      author: item.fields?.byline ?? null,
      content: null,
      category,
      credibility: {
        score: 0.93,
        level: "high" as const,
        label: "Alta Credibilidade",
        sourceTier: "tier1" as const,
      },
    }));
  } catch {
    return [];
  }
}

function deduplicateArticles(articles: Article[]): Article[] {
  const seen = new Set<string>();
  return articles.filter((a) => {
    const key = a.id;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoriesParam = searchParams.get("categories");

  if (!categoriesParam) {
    return NextResponse.json({ error: "categories param required" }, { status: 400 });
  }

  const categories = categoriesParam.split(",") as Category[];

  const results = await Promise.all(
    categories.map(async (category) => {
      const [newsApiArticles, guardianArticles] = await Promise.all([
        fetchFromNewsApi(category),
        fetchFromGuardian(category),
      ]);
      return deduplicateArticles([...guardianArticles, ...newsApiArticles]);
    })
  );

  const allArticles = deduplicateArticles(results.flat()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const hasKeys = !!(NEWS_API_KEY || GUARDIAN_API_KEY);

  return NextResponse.json({
    articles: allArticles,
    total: allArticles.length,
    hasApiKeys: hasKeys,
  });
}
