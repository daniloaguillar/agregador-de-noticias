"use client";

import { PrismaNoticia, PrismaDensidade, PrismaIntensidade, PrismaLayout } from "@/lib/prisma-types";
import { CATEGORIAS } from "@/lib/prisma-data";
import { SourceStack, TrustBadge, DivergenceFlag, EditorialPlaceholder } from "./Atoms";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

function sizeFor(idx: number, layout: PrismaLayout) {
  if (layout === "grid") return "md";
  if (layout === "lista") return "sm";
  const pattern = ["md", "md", "sm", "md", "sm", "md"] as const;
  return pattern[idx % pattern.length];
}

export function NewsCard({
  noticia,
  size = "md",
  density,
  intensity,
  onOpen,
}: {
  noticia: PrismaNoticia;
  size?: "sm" | "md" | "lg";
  density: PrismaDensidade;
  intensity: PrismaIntensidade;
  onOpen: (id: string) => void;
}) {
  const cat = CATEGORIAS.find((c) => c.id === noticia.categoria);
  const hasDiverg = !!noticia.divergencia;

  return (
    <article
      className={cx("card", `card--${size}`, `card--${density}`, hasDiverg && "card--diverg")}
      onClick={() => onOpen(noticia.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onOpen(noticia.id)}
    >
      {size === "lg" && (
        <EditorialPlaceholder label={cat?.nome.toLowerCase() ?? "notícia"} ratio="16/9" seed={noticia.id.length} />
      )}
      {size === "md" && (
        <EditorialPlaceholder label={cat?.nome.toLowerCase() ?? "notícia"} ratio="4/3" seed={noticia.id.length} />
      )}

      <div className="card__body">
        <div className="card__meta">
          <span className="card__cat">{cat?.nome}</span>
          <span className="card__dot">·</span>
          <span className="card__date">{noticia.data}</span>
        </div>

        <h3 className="card__title">{noticia.titulo}</h3>
        {size !== "sm" && noticia.subtitulo && (
          <p className="card__sub">{noticia.subtitulo}</p>
        )}

        <div className="card__foot">
          <SourceStack ids={noticia.fontes} />
          <TrustBadge score={noticia.score} intensity={intensity} showLabel={size === "lg"} />
        </div>

        {hasDiverg && (
          <div className="card__diverg">
            <DivergenceFlag compact />
          </div>
        )}
      </div>
    </article>
  );
}

export { sizeFor };
