"use client";

import { PrismaNoticia, PrismaIntensidade, PrismaTipografia } from "@/lib/prisma-types";
import { CATEGORIAS, FONTES } from "@/lib/prisma-data";
import { EditorialPlaceholder, TrustBadge } from "./Atoms";
import { FactCheckPanel } from "./FactCheckPanel";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export function ArticleView({
  noticia,
  onBack,
  intensity,
  typo,
}: {
  noticia: PrismaNoticia;
  onBack: () => void;
  intensity: PrismaIntensidade;
  typo: PrismaTipografia;
}) {
  const cat = CATEGORIAS.find((c) => c.id === noticia.categoria);

  return (
    <div className={cx("article", `typo--${typo}`)}>
      <div className="article__top">
        <button className="btn btn--ghost" onClick={onBack}>
          ← voltar ao feed
        </button>
        <span className="article__crumb">{cat?.nome}</span>
      </div>

      <article className="article__body">
        <div className="article__eyebrow">{cat?.nome.toUpperCase()}</div>
        <h1 className="article__title">{noticia.titulo}</h1>
        {noticia.subtitulo && <p className="article__sub">{noticia.subtitulo}</p>}

        <div className="article__byline">
          <span>
            Por <strong>{noticia.autor}</strong>
          </span>
          <span className="article__sep">·</span>
          <span>{noticia.data}</span>
          <span className="article__sep">·</span>
          <span>{noticia.leitura} de leitura</span>
        </div>

        <EditorialPlaceholder
          label={`cobertura · ${cat?.nome.toLowerCase() ?? ""}`}
          ratio="16/9"
          seed={noticia.id.length}
        />

        <FactCheckPanel noticia={noticia} intensity={intensity} />

        <div className="article__prose">
          {(
            noticia.corpo ?? [
              "Esta matéria ainda não possui corpo completo no protótipo. O painel de verificação acima reúne o essencial da cobertura.",
            ]
          ).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {noticia.url && (
          <div style={{ margin: "24px 0" }}>
            <a
              href={noticia.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              Ler na fonte original →
            </a>
          </div>
        )}

        <div className="article__foot">
          <div className="article__foot-title">
            Esta notícia também foi publicada por
          </div>
          <ul className="article__also">
            {noticia.fontes.map((id) => {
              const f = FONTES[id];
              if (!f) return null;
              return (
                <li key={id} className="article__also-item">
                  <span className="src-chip">{f.sigla}</span>
                  <span>
                    <strong>{f.nome}</strong>
                    <em>{f.tipo}</em>
                  </span>
                  <TrustBadge score={f.score} intensity="discreta" showLabel={false} />
                </li>
              );
            })}
          </ul>
        </div>
      </article>
    </div>
  );
}
