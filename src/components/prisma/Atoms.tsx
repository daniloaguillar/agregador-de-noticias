"use client";

import { FONTES } from "@/lib/prisma-data";
import { PrismaIntensidade } from "@/lib/prisma-types";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

// ── SourceStack ──────────────────────────────────────────────────────────────
export function SourceStack({ ids, max = 4 }: { ids: string[]; max?: number }) {
  const list = ids.slice(0, max);
  return (
    <div className="src-stack" aria-label={`${ids.length} fontes`}>
      {list.map((id, i) => {
        const f = FONTES[id];
        return (
          <span key={id} className="src-chip" style={{ zIndex: 10 - i }} title={f?.nome ?? id}>
            {f?.sigla ?? id.slice(0, 2).toUpperCase()}
          </span>
        );
      })}
      {ids.length > max && (
        <span className="src-chip src-chip--more">+{ids.length - max}</span>
      )}
    </div>
  );
}

// ── TrustBadge ───────────────────────────────────────────────────────────────
function scoreTone(score: number) {
  if (score >= 90) return "high";
  if (score >= 80) return "mid";
  return "low";
}
function scoreLabel(score: number) {
  if (score >= 90) return "Alta confiabilidade";
  if (score >= 80) return "Confiável";
  if (score >= 70) return "Moderada";
  return "Baixa";
}

export function TrustBadge({
  score,
  intensity = "media",
  showLabel = true,
}: {
  score: number;
  intensity?: PrismaIntensidade;
  showLabel?: boolean;
}) {
  const tone = scoreTone(score);

  if (intensity === "discreta") {
    return (
      <span className={cx("trust trust--discreta", `trust--${tone}`)}>
        <span className="trust__dot" />
        <span className="trust__num">{score}</span>
      </span>
    );
  }

  if (intensity === "forte") {
    const circ = 94.25;
    return (
      <span className={cx("trust trust--forte", `trust--${tone}`)}>
        <span className="trust__ring">
          <svg viewBox="0 0 36 36" width="34" height="34">
            <circle cx="18" cy="18" r="15" className="trust__ring-bg" />
            <circle
              cx="18" cy="18" r="15" className="trust__ring-fg"
              strokeDasharray={`${(score / 100) * circ} ${circ}`}
            />
          </svg>
          <span className="trust__ring-num">{score}</span>
        </span>
        {showLabel && <span className="trust__label">{scoreLabel(score)}</span>}
      </span>
    );
  }

  // media (default)
  return (
    <span className={cx("trust trust--media", `trust--${tone}`)}>
      <span className="trust__bar"><span style={{ width: `${score}%` }} /></span>
      <span className="trust__num">{score}</span>
      {showLabel && <span className="trust__label">· {scoreLabel(score)}</span>}
    </span>
  );
}

// ── DivergenceFlag ───────────────────────────────────────────────────────────
export function DivergenceFlag({ compact }: { compact?: boolean }) {
  return (
    <span
      className={cx("diverg", compact && "diverg--compact")}
      title="Fontes divergem sobre esta matéria"
    >
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 1 L11 11 L1 11 Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M6 5 L6 8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="6" cy="9.5" r="0.6" fill="currentColor" />
      </svg>
      <span>Divergência entre fontes</span>
    </span>
  );
}

// ── EditorialPlaceholder ─────────────────────────────────────────────────────
export function EditorialPlaceholder({
  label,
  ratio = "4/3",
  seed = 0,
}: {
  label: string;
  ratio?: string;
  seed?: number;
}) {
  const rot = (seed % 3 - 1) * 3;
  return (
    <div className="ph" style={{ aspectRatio: ratio }}>
      <div className="ph__stripes" />
      <div className="ph__label" style={{ transform: `rotate(${rot}deg)` }}>
        [ imagem · {label} ]
      </div>
    </div>
  );
}
