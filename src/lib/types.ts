export interface Article {
  id: string;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  content: string | null;
  category: Category;
  credibility: CredibilityInfo;
}

export interface CredibilityInfo {
  score: number; // 0-1
  level: "high" | "medium" | "low" | "unknown";
  label: string;
  sourceTier: "tier1" | "tier2" | "tier3" | "unknown";
  factChecks?: FactCheckResult[];
}

export interface FactCheckResult {
  text: string;
  claimReview: {
    publisher: { name: string };
    url: string;
    title: string;
    reviewDate: string;
    textualRating: string;
    languageCode: string;
  }[];
}

export type Category =
  | "technology"
  | "science"
  | "health"
  | "business"
  | "sports"
  | "entertainment"
  | "politics"
  | "world"
  | "environment";

export interface CategoryConfig {
  id: Category;
  label: string;
  description: string;
  icon: string;
  color: string;
  newsApiCategory: string;
  trustedSources: string[];
}

export interface NewsApiResponse {
  status: string;
  totalResults: number;
  articles: NewsApiArticle[];
}

export interface NewsApiArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}
