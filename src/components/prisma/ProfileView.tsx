"use client";

import { useState } from "react";
import { CATEGORIAS } from "@/lib/prisma-data";
import { PrismaTipografia } from "@/lib/prisma-types";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function ProfileView({
  selectedCats,
  setSelectedCats,
  onBack,
  typo,
}: {
  selectedCats: string[];
  setSelectedCats: (cats: string[]) => void;
  onBack: () => void;
  typo: PrismaTipografia;
}) {
  const toggle = (id: string) => {
    setSelectedCats(
      selectedCats.includes(id)
        ? selectedCats.filter((c) => c !== id)
        : [...selectedCats, id]
    );
  };

  const [notif, setNotif] = useState({
    "alta-prioridade": true,
    divergencias: true,
    "resumo-diario": false,
    breaking: false,
  });
  const [minScore, setMinScore] = useState(75);

  const stats = { lidas: 47, salvas: 12, fontes: 9, dias: 23 };

  return (
    <div className={cx("prof", `typo--${typo}`)}>
      <div className="prof__top">
        <button className="btn btn--ghost" onClick={onBack}>← voltar ao feed</button>
        <span className="prof__crumb">Perfil</span>
      </div>

      <header className="prof__hero">
        <div className="prof__avatar">M</div>
        <div>
          <div className="prof__eyebrow">Suas preferências</div>
          <h1 className="prof__title">Maria Antunes</h1>
          <p className="prof__sub">Leitora desde abril de 2026 · plano gratuito</p>
        </div>
      </header>

      <section className="prof__stats">
        {[
          [stats.lidas, "matérias lidas"],
          [stats.salvas, "salvas"],
          [stats.fontes, "fontes consultadas"],
          [stats.dias, "dias ativa"],
        ].map(([n, l]) => (
          <div className="stat" key={String(l)}>
            <span className="stat__num">{n}</span>
            <span className="stat__lbl">{l}</span>
          </div>
        ))}
      </section>

      <section className="prof__sec">
        <div className="prof__sec-head">
          <h2>Áreas de interesse</h2>
          <span className="prof__sec-meta">
            {selectedCats.length === 0 ? "todas" : `${selectedCats.length} selecionadas`}
          </span>
        </div>
        <p className="prof__sec-desc">
          Escolha quais tópicos devem aparecer no seu feed. Você pode alternar a qualquer momento.
        </p>
        <div className="prof__chips">
          <button
            className={cx("onb-chip", selectedCats.length === 0 && "onb-chip--on")}
            onClick={() => setSelectedCats([])}
          >
            <span className="onb-chip__check">{selectedCats.length === 0 ? "✓" : ""}</span>
            <span>Todas as áreas</span>
          </button>
          {CATEGORIAS.map((c) => {
            const on = selectedCats.includes(c.id);
            return (
              <button key={c.id} className={cx("onb-chip", on && "onb-chip--on")} onClick={() => toggle(c.id)}>
                <span className="onb-chip__check">{on ? "✓" : ""}</span>
                <span>{c.nome}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="prof__sec">
        <div className="prof__sec-head"><h2>Notificações</h2></div>
        <ul className="prof__list">
          {(
            [
              ["alta-prioridade", "Matérias de alta prioridade", "Apenas assuntos com score ≥ 90 e em múltiplas fontes"],
              ["divergencias", "Divergências entre fontes", "Quando fontes confiáveis reportam versões diferentes"],
              ["resumo-diario", "Resumo diário", "Manhãs de dias úteis, às 7h"],
              ["breaking", "Alertas de última hora", "Com moderação — apenas fatos confirmados"],
            ] as const
          ).map(([k, t, d]) => (
            <li key={k} className="prof__row">
              <div>
                <div className="prof__row-t">{t}</div>
                <div className="prof__row-d">{d}</div>
              </div>
              <button
                className={cx("sw", notif[k] && "sw--on")}
                onClick={() => setNotif((n) => ({ ...n, [k]: !n[k] }))}
                role="switch"
                aria-checked={notif[k]}
              >
                <span className="sw__dot" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="prof__sec">
        <div className="prof__sec-head"><h2>Filtros de confiabilidade</h2></div>
        <div className="prof__slider">
          <div className="prof__slider-lbl">
            <span>Score mínimo para aparecer no feed</span>
            <span className="prof__slider-val">{minScore}</span>
          </div>
          <input
            type="range" min="50" max="100" step="1"
            value={minScore}
            onChange={(e) => setMinScore(Number(e.target.value))}
            className="prof__range"
          />
          <div className="prof__slider-hint">
            Matérias com score abaixo de {minScore} não aparecem no seu feed.
          </div>
        </div>
      </section>
    </div>
  );
}
