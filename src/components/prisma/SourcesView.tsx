"use client";

import { useState, useMemo } from "react";
import { FONTES } from "@/lib/prisma-data";
import { PrismaTipografia } from "@/lib/prisma-types";
import { TrustBadge } from "./Atoms";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function SourcesView({ onBack, typo }: { onBack: () => void; typo: PrismaTipografia }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const sources = Object.entries(FONTES).map(([id, f]) => ({ id, ...f }));

  const filtered = useMemo(() => {
    let list = sources;
    if (filter === "high") list = list.filter((s) => s.score >= 90);
    if (filter === "esp")  list = list.filter((s) => /especia|cient|acad/i.test(s.tipo));
    if (filter === "intl") list = list.filter((s) => /intern/i.test(s.tipo));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((s) => s.nome.toLowerCase().includes(q) || s.tipo.toLowerCase().includes(q));
    }
    return list;
  }, [query, filter, sources]);

  return (
    <div className={cx("dir", `typo--${typo}`)}>
      <div className="prof__top">
        <button className="btn btn--ghost" onClick={onBack}>← voltar ao feed</button>
        <span className="prof__crumb">Fontes</span>
      </div>

      <header className="dir__head">
        <div className="onb-eyebrow">Diretório</div>
        <h1 className="dir__title">Fontes confiáveis do Prisma</h1>
        <p className="dir__sub">
          Cada fonte passa por avaliação inicial, revisão trimestral e pode ser despromovida se
          repetidamente apresentar falhas factuais.
        </p>
      </header>

      <div className="dir__tools">
        <div className="search">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <circle cx="6" cy="6" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M9.5 9.5 L13 13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar fonte..." />
        </div>
        <div className="chips">
          {([["all", "Todas"], ["high", "Score ≥ 90"], ["esp", "Especializadas"], ["intl", "Internacionais"]] as const).map(
            ([k, l]) => (
              <button key={k} className={cx("chip", filter === k && "chip--on")} onClick={() => setFilter(k)}>
                {l}
              </button>
            )
          )}
        </div>
      </div>

      <div className="dir__grid">
        {filtered.map((s) => (
          <article key={s.id} className="srccard">
            <div className="srccard__head">
              <span className="srccard__sigla">{s.sigla}</span>
              <div>
                <h3 className="srccard__name">{s.nome}</h3>
                <div className="srccard__tipo">{s.tipo}</div>
              </div>
            </div>
            <div className="srccard__body">
              <TrustBadge score={s.score} intensity="forte" />
            </div>
            <ul className="srccard__meta">
              <li><span>Transparência</span><strong>{s.score >= 90 ? "Alta" : "Média"}</strong></li>
              <li><span>Revisão</span><strong>Trimestral</strong></li>
              <li><span>Correções</span><strong>Política pública</strong></li>
              <li><span>Independência</span><strong>Editorial</strong></li>
            </ul>
            <div className="srccard__foot">
              <span>Desde 2026 no Prisma</span>
              <a href="#" onClick={(e) => e.preventDefault()}>metodologia →</a>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty"><p>Nenhuma fonte corresponde aos filtros.</p></div>
      )}
    </div>
  );
}
