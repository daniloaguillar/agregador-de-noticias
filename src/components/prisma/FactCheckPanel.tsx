"use client";

import { useState } from "react";
import { PrismaNoticia, PrismaIntensidade } from "@/lib/prisma-types";
import { FONTES } from "@/lib/prisma-data";
import { TrustBadge, DivergenceFlag } from "./Atoms";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function FactCheckPanel({
  noticia,
  intensity,
}: {
  noticia: PrismaNoticia;
  intensity: PrismaIntensidade;
}) {
  const [open, setOpen] = useState(false);
  const fontes = noticia.fontes.map((id) => ({ id, ...FONTES[id] })).filter((f) => f.nome);
  const hasDiverg = !!noticia.divergencia;

  return (
    <section className={cx("fc", hasDiverg && "fc--diverg")}>
      <button className="fc__head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <div className="fc__head-left">
          <TrustBadge score={noticia.score} intensity={intensity} />
          <span className="fc__sources-count">
            {fontes.length}{" "}
            {fontes.length === 1 ? "fonte confirmando" : "fontes confirmando"}
          </span>
          {hasDiverg && <DivergenceFlag compact />}
        </div>
        <span className="fc__toggle" aria-hidden="true">
          {open ? "– fechar" : "+ ver verificação"}
        </span>
      </button>

      {open && (
        <div className="fc__body">
          {noticia.claims && (
            <div className="fc__block">
              <div className="fc__block-title">Afirmações avaliadas</div>
              <ul className="fc__claims">
                {noticia.claims.map((c, i) => (
                  <li key={i} className={cx("fc__claim", `fc__claim--${c.status}`)}>
                    <span className="fc__claim-mark">
                      {c.status === "verificado" && "✓"}
                      {c.status === "em-analise" && "…"}
                      {c.status === "divergente" && "⇌"}
                    </span>
                    <span className="fc__claim-text">{c.texto}</span>
                    <span className="fc__claim-meta">
                      {c.fontes} fonte{c.fontes > 1 ? "s" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="fc__block">
            <div className="fc__block-title">Cruzamento de fontes</div>
            <ul className="fc__fontes">
              {fontes.map((f, i) => (
                <li key={i} className="fc__fonte">
                  <span className="fc__fonte-sigla">{f.sigla}</span>
                  <span className="fc__fonte-nome">
                    <strong>{f.nome}</strong>
                    <span className="fc__fonte-tipo">{f.tipo}</span>
                  </span>
                  <TrustBadge score={f.score} intensity="discreta" showLabel={false} />
                </li>
              ))}
            </ul>
          </div>

          {hasDiverg && noticia.divergencia && (
            <div className="fc__block fc__block--diverg">
              <div className="fc__block-title">
                <span className="fc__diverg-icon">⚠</span>{" "}
                {noticia.divergencia.titulo}
              </div>
              <p className="fc__diverg-sum">{noticia.divergencia.resumo}</p>
              <ul className="fc__posicoes">
                {noticia.divergencia.posicoes.map((p, i) => {
                  const f = FONTES[p.fonte];
                  return (
                    <li key={i} className="fc__posicao">
                      <span className="fc__posicao-src">
                        {f?.sigla ?? p.fonte} <em>{f?.nome ?? p.fonte}</em>
                      </span>
                      <span className="fc__posicao-txt">{p.posicao}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="fc__foot">
            <span>Metodologia: cruzamento automático + revisão editorial.</span>
            <a href="#" onClick={(e) => e.preventDefault()}>
              Como verificamos →
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
