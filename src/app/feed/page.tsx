"use client";

import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PrismaNoticia, PrismaRoute, PrismaLayout, PrismaTipografia, PrismaTema, PrismaIntensidade, PrismaDensidade } from "@/lib/prisma-types";
import { FONTES, NOTICIAS_DEMO } from "@/lib/prisma-data";
import { Feed } from "@/components/prisma/Feed";
import { ArticleView } from "@/components/prisma/ArticleView";
import { ProfileView } from "@/components/prisma/ProfileView";
import { SourcesView } from "@/components/prisma/SourcesView";
import { MethodView } from "@/components/prisma/MethodView";
import { articleToPrisma, injectSourceIntoFontes } from "@/lib/api-adapter";

const STORAGE_KEY = "prisma_categories";

const DEFAULTS = {
  densidade: "confortavel" as PrismaDensidade,
  tipografia: "serif" as PrismaTipografia,
  tema: "light" as PrismaTema,
  accent: "#fd6d6d",
  intensidade: "forte" as PrismaIntensidade,
  layout: "masonry" as PrismaLayout,
};

function FeedApp() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Tweak settings
  const [tweak, setTweakState] = useState(DEFAULTS);
  const setTweak = <K extends keyof typeof DEFAULTS>(key: K, val: (typeof DEFAULTS)[K]) =>
    setTweakState((prev) => ({ ...prev, [key]: val }));

  // Routing state
  const [route, setRoute] = useState<PrismaRoute>("feed");
  const [openId, setOpenId] = useState<string | null>(null);

  // Categories
  const categoriesParam = searchParams.get("categories");
  const [selectedCats, setSelectedCats] = useState<string[]>(() => {
    if (categoriesParam) return categoriesParam.split(",");
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"); } catch { return []; }
  });

  // News data
  const [noticias, setNoticias] = useState<PrismaNoticia[]>([]);
  const [hasApiKeys, setHasApiKeys] = useState(true);
  const [loading, setLoading] = useState(true);
  const fontesDynamic = useRef({ ...FONTES });

  // Apply theme and accent
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", tweak.tema);
    document.documentElement.style.setProperty("--accent", tweak.accent);
  }, [tweak.tema, tweak.accent]);

  // Redirect if no categories
  useEffect(() => {
    if (!categoriesParam && selectedCats.length === 0) {
      router.push("/");
    }
  }, [categoriesParam, selectedCats.length, router]);

  const fetchNews = useCallback(async () => {
    const cats = categoriesParam ? categoriesParam.split(",") : selectedCats;
    if (!cats.length) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/news?categories=${cats.join(",")}`);
      if (res.ok) {
        const data = await res.json();
        setHasApiKeys(data.hasApiKeys);
        if (data.articles?.length > 0) {
          injectSourceIntoFontes(fontesDynamic.current, data.articles);
          setNoticias(data.articles.map(articleToPrisma));
          return;
        }
      }
    } catch { /* fall through to demo */ }

    // Demo fallback filtered by selected categories
    const cats2 = categoriesParam ? categoriesParam.split(",") : selectedCats;
    const catMap: Record<string, string> = {
      technology: "tecnologia", science: "ciencia", health: "saude",
      business: "economia", sports: "esportes", entertainment: "cultura",
      politics: "politica", world: "internacional", environment: "meio-ambiente",
    };
    const mappedCats = cats2.map((c) => catMap[c] ?? c);
    const filtered = NOTICIAS_DEMO.filter((n) => !mappedCats.length || mappedCats.includes(n.categoria));
    setNoticias(filtered.length > 0 ? filtered : NOTICIAS_DEMO);
    setHasApiKeys(false);
    setLoading(false);
  }, [categoriesParam, selectedCats]);

  useEffect(() => { fetchNews().finally(() => setLoading(false)); }, [fetchNews]);

  const noticia = openId ? (noticias.find((n) => n.id === openId) ?? NOTICIAS_DEMO.find((n) => n.id === openId) ?? null) : null;

  const handleSetCats = (cats: string[]) => {
    setSelectedCats(cats);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cats));
    router.replace(`/feed?categories=${cats.join(",")}`);
  };

  const handleOpen = (id: string) => {
    setOpenId(id);
    setRoute("feed");
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setOpenId(null);
    setRoute("feed");
  };

  // Tweaks panel (floating)
  const [tweaksOpen, setTweaksOpen] = useState(false);

  return (
    <>
      {noticia ? (
        <ArticleView
          noticia={noticia}
          onBack={handleBack}
          intensity={tweak.intensidade}
          typo={tweak.tipografia}
        />
      ) : route === "perfil" ? (
        <ProfileView
          selectedCats={selectedCats}
          setSelectedCats={handleSetCats}
          onBack={() => setRoute("feed")}
          typo={tweak.tipografia}
        />
      ) : route === "fontes" ? (
        <SourcesView onBack={() => setRoute("feed")} typo={tweak.tipografia} />
      ) : route === "metodologia" ? (
        <MethodView onBack={() => setRoute("feed")} typo={tweak.tipografia} />
      ) : (
        <Feed
          noticias={loading ? [] : noticias}
          selectedCats={selectedCats}
          setSelectedCats={handleSetCats}
          layout={tweak.layout}
          density={tweak.densidade}
          intensity={tweak.intensidade}
          typo={tweak.tipografia}
          onOpen={handleOpen}
          onNavigate={setRoute}
          hasApiKeys={hasApiKeys}
        />
      )}

      {/* Tweaks floating button */}
      <button
        onClick={() => setTweaksOpen((o) => !o)}
        style={{
          position: "fixed", bottom: 16, right: 16, zIndex: 1000,
          background: "var(--ink)", color: "var(--paper)",
          border: "none", borderRadius: "var(--radius)",
          font: "500 11px/1 var(--sans)", letterSpacing: "0.1em",
          padding: "10px 14px", cursor: "pointer",
          boxShadow: "0 4px 16px rgba(0,0,0,.2)",
        }}
      >
        ⚙ Tweaks
      </button>

      {tweaksOpen && (
        <div
          style={{
            position: "fixed", bottom: 56, right: 16, zIndex: 1001,
            background: "var(--paper)", border: "1px solid var(--line)",
            padding: "16px", width: 260,
            boxShadow: "0 8px 32px rgba(0,0,0,.15)",
            font: "400 12px/1.5 var(--sans)", color: "var(--ink)",
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 13 }}>Tweaks</div>

          {/* Tema */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: "var(--ink-3)", marginBottom: 4, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em" }}>Tema</div>
            <div style={{ display: "flex", gap: 4 }}>
              {(["light", "dark"] as PrismaTema[]).map((v) => (
                <button key={v} onClick={() => setTweak("tema", v)}
                  style={{ flex: 1, padding: "6px 0", border: "1px solid var(--line)", cursor: "pointer", background: tweak.tema === v ? "var(--ink)" : "var(--paper)", color: tweak.tema === v ? "var(--paper)" : "var(--ink)", fontSize: 12 }}>
                  {v === "light" ? "Claro" : "Escuro"}
                </button>
              ))}
            </div>
          </div>

          {/* Tipografia */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: "var(--ink-3)", marginBottom: 4, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em" }}>Tipografia</div>
            <div style={{ display: "flex", gap: 4 }}>
              {(["serif", "sans"] as PrismaTipografia[]).map((v) => (
                <button key={v} onClick={() => setTweak("tipografia", v)}
                  style={{ flex: 1, padding: "6px 0", border: "1px solid var(--line)", cursor: "pointer", background: tweak.tipografia === v ? "var(--ink)" : "var(--paper)", color: tweak.tipografia === v ? "var(--paper)" : "var(--ink)", fontSize: 12 }}>
                  {v === "serif" ? "Serifada" : "Sem serifa"}
                </button>
              ))}
            </div>
          </div>

          {/* Layout */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: "var(--ink-3)", marginBottom: 4, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em" }}>Layout</div>
            <div style={{ display: "flex", gap: 4 }}>
              {(["masonry", "grid", "lista"] as PrismaLayout[]).map((v) => (
                <button key={v} onClick={() => setTweak("layout", v)}
                  style={{ flex: 1, padding: "6px 0", border: "1px solid var(--line)", cursor: "pointer", background: tweak.layout === v ? "var(--ink)" : "var(--paper)", color: tweak.layout === v ? "var(--paper)" : "var(--ink)", fontSize: 11 }}>
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Selos */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: "var(--ink-3)", marginBottom: 4, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em" }}>Selos de verificação</div>
            <div style={{ display: "flex", gap: 4 }}>
              {(["discreta", "media", "forte"] as PrismaIntensidade[]).map((v) => (
                <button key={v} onClick={() => setTweak("intensidade", v)}
                  style={{ flex: 1, padding: "6px 0", border: "1px solid var(--line)", cursor: "pointer", background: tweak.intensidade === v ? "var(--ink)" : "var(--paper)", color: tweak.intensidade === v ? "var(--paper)" : "var(--ink)", fontSize: 11 }}>
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Accent */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ color: "var(--ink-3)", marginBottom: 4, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em" }}>Cor de destaque</div>
            <input type="color" value={tweak.accent} onChange={(e) => setTweak("accent", e.target.value)}
              style={{ width: "100%", height: 28, border: "1px solid var(--line)", cursor: "pointer", padding: 0 }} />
          </div>

          {/* Actions */}
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
            <button onClick={() => { router.push("/"); }} style={{ padding: "6px 10px", border: "1px solid var(--line)", background: "transparent", cursor: "pointer", fontSize: 11, textAlign: "left", color: "var(--ink-2)" }}>
              Reiniciar onboarding
            </button>
            <button onClick={() => { setTweaksOpen(false); setOpenId("n5"); setRoute("feed"); }}
              style={{ padding: "6px 10px", border: "1px solid var(--line)", background: "transparent", cursor: "pointer", fontSize: 11, textAlign: "left", color: "var(--ink-2)" }}>
              Ver notícia com divergência
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function FeedPage() {
  return (
    <Suspense fallback={<div style={{ display: "grid", placeItems: "center", minHeight: "100vh", fontFamily: "var(--serif)", color: "var(--ink-3)" }}>Carregando…</div>}>
      <FeedApp />
    </Suspense>
  );
}
