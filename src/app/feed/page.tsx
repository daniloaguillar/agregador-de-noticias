"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Article, Category } from "@/lib/types";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/categories";
import { NewsCard } from "@/components/NewsCard";
import { Header } from "@/components/Header";
import { ApiKeyBanner } from "@/components/ApiKeyBanner";
import { Loader2, Newspaper, AlertCircle } from "lucide-react";
import { MOCK_ARTICLES } from "@/lib/mock-articles";

const STORAGE_KEY = "agrega_news_categories";

function FeedContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [hasApiKeys, setHasApiKeys] = useState(true);

  const categoriesParam = searchParams.get("categories");
  const selectedCategories = categoriesParam
    ? (categoriesParam.split(",") as Category[])
    : [];

  const fetchNews = useCallback(async () => {
    if (selectedCategories.length === 0) {
      router.push("/");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/news?categories=${selectedCategories.join(",")}`
      );

      if (!res.ok) throw new Error("Falha ao buscar notícias");

      const data = await res.json();
      setHasApiKeys(data.hasApiKeys);

      if (data.articles && data.articles.length > 0) {
        setArticles(data.articles);
      } else {
        // Fall back to mock articles filtered by selected categories
        const filtered = MOCK_ARTICLES.filter((a) =>
          selectedCategories.includes(a.category)
        );
        setArticles(filtered.length > 0 ? filtered : MOCK_ARTICLES);
      }
    } catch {
      setError("Não foi possível carregar as notícias. Exibindo exemplos.");
      const filtered = MOCK_ARTICLES.filter((a) =>
        selectedCategories.includes(a.category)
      );
      setArticles(filtered.length > 0 ? filtered : MOCK_ARTICLES);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriesParam]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const displayedArticles =
    activeCategory === "all"
      ? articles
      : articles.filter((a) => a.category === activeCategory);

  const selectedCategoryConfigs = selectedCategories
    .map((id) => CATEGORY_MAP.get(id))
    .filter(Boolean);

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onRefresh={fetchNews}
        loading={loading}
      />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 space-y-5">
        {/* Banners */}
        {!hasApiKeys && <ApiKeyBanner />}

        {error && (
          <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs">
            <AlertCircle size={14} className="flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Active categories summary */}
        {selectedCategoryConfigs.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-400">Acompanhando:</span>
            {selectedCategoryConfigs.map((cat) =>
              cat ? (
                <span key={cat.id} className="text-xs text-gray-600 font-medium">
                  {cat.icon} {cat.label}
                </span>
              ) : null
            )}
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-400">
            <Loader2 size={24} className="animate-spin" />
            <p className="text-sm">Buscando notícias verificadas...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && displayedArticles.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-400">
            <Newspaper size={32} strokeWidth={1.5} />
            <p className="text-sm font-medium text-gray-600">Nenhuma notícia encontrada</p>
            <p className="text-xs text-center max-w-xs">
              Tente atualizar ou selecionar outras categorias.
            </p>
          </div>
        )}

        {/* News grid */}
        {!loading && displayedArticles.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-400">
                {displayedArticles.length} notícia{displayedArticles.length !== 1 ? "s" : ""}
                {activeCategory !== "all" && ` em ${CATEGORY_MAP.get(activeCategory)?.label}`}
              </p>
              <p className="text-[11px] text-gray-300">
                Atualizado {new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedArticles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          </>
        )}

        {/* Footer credibility note */}
        {!loading && displayedArticles.length > 0 && (
          <div className="pt-4 pb-8 border-t border-gray-100 text-center">
            <p className="text-[11px] text-gray-400 leading-relaxed max-w-md mx-auto">
              Todas as notícias provêm de fontes com padrões editoriais estabelecidos. A credibilidade é calculada com base no histórico editorial da fonte, transparência e verificação do{" "}
              <span className="font-medium">Google Fact Check Tools</span>.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function FeedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 size={24} className="animate-spin text-gray-400" />
        </div>
      }
    >
      <FeedContent />
    </Suspense>
  );
}
