export interface SourceInfo {
  domain: string;
  name: string;
  tier: "tier1" | "tier2" | "tier3";
  credibilityScore: number;
  newsApiId?: string;
}

// Tier 1: International wire services and broadcasters with rigorous editorial standards
// Tier 2: Major publications with strong standards, may have some editorial perspective
// Tier 3: Reputable but niche or with noted biases — still reliable for facts

export const TRUSTED_SOURCES: SourceInfo[] = [
  // Tier 1 — Wire services / public broadcasters
  { domain: "reuters.com", name: "Reuters", tier: "tier1", credibilityScore: 0.97, newsApiId: "reuters" },
  { domain: "apnews.com", name: "Associated Press", tier: "tier1", credibilityScore: 0.96, newsApiId: "associated-press" },
  { domain: "bbc.com", name: "BBC News", tier: "tier1", credibilityScore: 0.95, newsApiId: "bbc-news" },
  { domain: "bbc.co.uk", name: "BBC News", tier: "tier1", credibilityScore: 0.95, newsApiId: "bbc-news" },
  { domain: "npr.org", name: "NPR", tier: "tier1", credibilityScore: 0.94, newsApiId: "npr" },
  { domain: "theguardian.com", name: "The Guardian", tier: "tier1", credibilityScore: 0.93, newsApiId: "the-guardian-uk" },
  { domain: "economist.com", name: "The Economist", tier: "tier1", credibilityScore: 0.95 },
  { domain: "ft.com", name: "Financial Times", tier: "tier1", credibilityScore: 0.95, newsApiId: "financial-times" },
  { domain: "nature.com", name: "Nature", tier: "tier1", credibilityScore: 0.98 },
  { domain: "science.org", name: "Science", tier: "tier1", credibilityScore: 0.98 },
  { domain: "who.int", name: "World Health Organization", tier: "tier1", credibilityScore: 0.97 },

  // Tier 1 — Major national papers
  { domain: "nytimes.com", name: "The New York Times", tier: "tier1", credibilityScore: 0.93, newsApiId: "the-new-york-times" },
  { domain: "washingtonpost.com", name: "The Washington Post", tier: "tier1", credibilityScore: 0.91, newsApiId: "the-washington-post" },
  { domain: "wsj.com", name: "Wall Street Journal", tier: "tier1", credibilityScore: 0.92, newsApiId: "the-wall-street-journal" },
  { domain: "bloomberg.com", name: "Bloomberg", tier: "tier1", credibilityScore: 0.93, newsApiId: "bloomberg" },
  { domain: "propublica.org", name: "ProPublica", tier: "tier1", credibilityScore: 0.94, newsApiId: "propublica" },
  { domain: "aljazeera.com", name: "Al Jazeera", tier: "tier1", credibilityScore: 0.90, newsApiId: "al-jazeera-english" },

  // Tier 2 — Tech & science specialized
  { domain: "wired.com", name: "Wired", tier: "tier2", credibilityScore: 0.88, newsApiId: "wired" },
  { domain: "arstechnica.com", name: "Ars Technica", tier: "tier2", credibilityScore: 0.89, newsApiId: "ars-technica" },
  { domain: "techcrunch.com", name: "TechCrunch", tier: "tier2", credibilityScore: 0.83, newsApiId: "techcrunch" },
  { domain: "theverge.com", name: "The Verge", tier: "tier2", credibilityScore: 0.84, newsApiId: "the-verge" },
  { domain: "technologyreview.com", name: "MIT Technology Review", tier: "tier2", credibilityScore: 0.92 },
  { domain: "scientificamerican.com", name: "Scientific American", tier: "tier2", credibilityScore: 0.94, newsApiId: "new-scientist" },
  { domain: "newscientist.com", name: "New Scientist", tier: "tier2", credibilityScore: 0.90 },
  { domain: "nationalgeographic.com", name: "National Geographic", tier: "tier2", credibilityScore: 0.93 },

  // Tier 2 — General news
  { domain: "abc.net.au", name: "ABC Australia", tier: "tier2", credibilityScore: 0.90, newsApiId: "abc-news-au" },
  { domain: "abcnews.go.com", name: "ABC News", tier: "tier2", credibilityScore: 0.87, newsApiId: "abc-news" },
  { domain: "cbsnews.com", name: "CBS News", tier: "tier2", credibilityScore: 0.86, newsApiId: "cbs-news" },
  { domain: "nbcnews.com", name: "NBC News", tier: "tier2", credibilityScore: 0.86, newsApiId: "nbc-news" },
  { domain: "time.com", name: "Time", tier: "tier2", credibilityScore: 0.87, newsApiId: "time" },
  { domain: "theatlantic.com", name: "The Atlantic", tier: "tier2", credibilityScore: 0.88, newsApiId: "the-atlantic" },

  // Tier 2 — Sports
  { domain: "espn.com", name: "ESPN", tier: "tier2", credibilityScore: 0.88, newsApiId: "espn" },
  { domain: "sports.yahoo.com", name: "Yahoo Sports", tier: "tier2", credibilityScore: 0.80 },

  // Tier 3 — Reputable but with noted perspectives
  { domain: "foxnews.com", name: "Fox News", tier: "tier3", credibilityScore: 0.65, newsApiId: "fox-news" },
  { domain: "politico.com", name: "Politico", tier: "tier2", credibilityScore: 0.85, newsApiId: "politico" },
  { domain: "axios.com", name: "Axios", tier: "tier2", credibilityScore: 0.86, newsApiId: "axios" },
  { domain: "buzzfeednews.com", name: "BuzzFeed News", tier: "tier3", credibilityScore: 0.70 },
  { domain: "vice.com", name: "Vice", tier: "tier3", credibilityScore: 0.72, newsApiId: "vice-news" },
];

export const SOURCE_MAP = new Map<string, SourceInfo>(
  TRUSTED_SOURCES.flatMap((s) => {
    const entries: [string, SourceInfo][] = [[s.domain, s]];
    if (s.newsApiId) entries.push([s.newsApiId, s]);
    return entries;
  })
);

export function getSourceInfo(identifier: string): SourceInfo | null {
  if (!identifier) return null;

  // Try direct lookup
  const direct = SOURCE_MAP.get(identifier.toLowerCase());
  if (direct) return direct;

  // Try domain extraction from URL
  try {
    const domain = new URL(identifier).hostname.replace(/^www\./, "");
    return SOURCE_MAP.get(domain) ?? null;
  } catch {
    return null;
  }
}

export function getCredibilityLevel(score: number): "high" | "medium" | "low" | "unknown" {
  if (score >= 0.85) return "high";
  if (score >= 0.70) return "medium";
  if (score > 0) return "low";
  return "unknown";
}

export function getCredibilityLabel(level: "high" | "medium" | "low" | "unknown"): string {
  const labels = {
    high: "Alta Credibilidade",
    medium: "Credibilidade Média",
    low: "Credibilidade Baixa",
    unknown: "Fonte Desconhecida",
  };
  return labels[level];
}
