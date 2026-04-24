"use client";

import { useState, useMemo } from "react";
import { PrismaNoticia, PrismaDensidade, PrismaIntensidade, PrismaLayout, PrismaRoute, PrismaTipografia } from "@/lib/prisma-types";
import { CATEGORIAS, NOTICIAS_DEMO } from "@/lib/prisma-data";
import { NewsCard, sizeFor } from "./NewsCard";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function Feed({
  noticias,
  selectedCats,
  setSelectedCats,
  layout,
  density,
  intensity,
  typo,
  onOpen,
  onNavigate,
  hasApiKeys,
}: {
  noticias: PrismaNoticia[];
  selectedCats: string[];
  setSelectedCats: (cats: string[]) => void;
  layout: PrismaLayout;
  density: PrismaDensidade;
  intensity: PrismaIntensidade;
  typo: PrismaTipografia;
  onOpen: (id: string) => void;
  onNavigate: (route: PrismaRoute) => void;
  hasApiKeys: boolean;
}) {
  const [q, setQ] = useState("");
  const [apiBannerDismissed, setApiBannerDismissed] = useState(false);

  const allNoticias = noticias.length > 0 ? noticias : NOTICIAS_DEMO;

  const filtered = useMemo(() => {
    let list = allNoticias;
    if (selectedCats.length) list = list.filter((n) => selectedCats.includes(n.categoria));
    if (q.trim()) {
      const t = q.toLowerCase();
      list = list.filter(
        (n) => n.titulo.toLowerCase().includes(t) || (n.subtitulo ?? "").toLowerCase().includes(t)
      );
    }
    return list;
  }, [allNoticias, selectedCats, q]);

  const destaque = filtered.find((n) => n.destaque) ?? filtered[0];
  const rest = filtered.filter((n) => n !== destaque);

  const today = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className={cx("feed", `typo--${typo}`)}>
      {/* API key banner */}
      {!hasApiKeys && !apiBannerDismissed && (
        <div className="api-banner">
          <span className="api-banner__icon">⚠</span>
          <div>
            <div className="api-banner__title">Configure sua chave de API para notícias reais</div>
            <div>
              Exibindo conteúdo de demonstração. Adicione{" "}
              <code>NEWS_API_KEY</code> ou <code>GUARDIAN_API_KEY</code> no{" "}
              <code>.env.local</code> para buscar notícias reais.{" "}
              <a href="https://newsapi.org/register" target="_blank" rel="noopener noreferrer">
                Obter chave gratuita →
              </a>
            </div>
          </div>
          <button className="api-banner__close" onClick={() => setApiBannerDismissed(true)}>✕</button>
        </div>
      )}

      <header className="mast">
        <div className="mast__row">
          <div className="mast__brand">
            <span className="mast__mark">◐</span>
            <span className="mast__name">Prisma</span>
            <span className="mast__tag">agregador verificado</span>
          </div>
          <div className="mast__date">{today}</div>
        </div>
        <div className="mast__rule" />
        <div className="mast__utils">
          <button className="mast__util" onClick={() => onNavigate("perfil")}>Perfil</button>
          <button className="mast__util" onClick={() => onNavigate("fontes")}>Fontes</button>
          <button className="mast__util" onClick={() => onNavigate("metodologia")}>Como verificamos</button>
          <div className="mast__search">
            <div className="search">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
                <path d="M9.5 9.5 L13 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar notícias..." />
            </div>
          </div>
        </div>
      </header>

      <div className="layout">
        {/* Sidebar */}
        <aside className="side" aria-label="Filtros por área">
          <div className="side__head">
            <span className="side__title">Áreas</span>
            {selectedCats.length > 0 && (
              <button className="side__clear" onClick={() => setSelectedCats([])}>limpar</button>
            )}
          </div>
          <ul className="side__list">
            <li>
              <button
                className={cx("side__item", selectedCats.length === 0 && "side__item--on")}
                onClick={() => setSelectedCats([])}
              >
                <span className="side__item-mark" />
                <span className="side__item-name">Todas as áreas</span>
                <span className="side__item-count">{allNoticias.length}</span>
              </button>
            </li>
            {CATEGORIAS.map((c) => {
              const on = selectedCats.includes(c.id);
              const count = allNoticias.filter((n) => n.categoria === c.id).length;
              if (count === 0) return null;
              return (
                <li key={c.id}>
                  <button
                    className={cx("side__item", on && "side__item--on")}
                    onClick={() =>
                      setSelectedCats(
                        on ? selectedCats.filter((x) => x !== c.id) : [...selectedCats, c.id]
                      )
                    }
                  >
                    <span className="side__item-mark" />
                    <span className="side__item-name">{c.nome}</span>
                    <span className="side__item-count">{count}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="side__foot">
            <div className="side__foot-title">No seu feed</div>
            <div className="side__foot-val">
              {selectedCats.length === 0
                ? "todas as áreas"
                : `${selectedCats.length} área${selectedCats.length > 1 ? "s" : ""}`}
            </div>
            <button className="side__foot-link" onClick={() => onNavigate("perfil")}>
              Ajustar preferências →
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          {filtered.length === 0 && (
            <div className="empty"><p>Nada encontrado com esses filtros.</p></div>
          )}

          {layout !== "lista" && destaque && (
            <section className="lead">
              <NewsCard noticia={destaque} size="lg" density={density} intensity={intensity} onOpen={onOpen} />
            </section>
          )}

          <section className={cx("grid", `grid--${layout}`)}>
            {(layout === "lista" ? filtered : rest).map((n, i) => (
              <NewsCard
                key={n.id}
                noticia={n}
                size={sizeFor(i, layout)}
                density={density}
                intensity={intensity}
                onOpen={onOpen}
              />
            ))}
          </section>

          <footer className="foot">
            <div className="foot__rule" />
            <div className="foot__text">
              <strong>Prisma</strong> agrega notícias de fontes verificadas e aplica cruzamento
              automático de fatos. A pontuação combina reputação histórica da fonte, presença em
              múltiplas redações independentes e transparência das evidências. Matérias com
              divergência entre fontes são sinalizadas explicitamente.
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
