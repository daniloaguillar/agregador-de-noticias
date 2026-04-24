"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIAS } from "@/lib/prisma-data";

const STORAGE_KEY = "prisma_categories";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

export default function OnboardingPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const cats = JSON.parse(saved) as string[];
        if (cats.length > 0) {
          router.replace(`/feed?categories=${cats.join(",")}`);
          return;
        }
      } catch { /* ignore */ }
    }
    setChecking(false);
  }, [router]);

  function toggle(id: string) {
    setSelected((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  function handleStart() {
    if (selected.size < 3) return;
    const cats = [...selected];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cats));
    router.push(`/feed?categories=${cats.join(",")}`);
  }

  if (checking) return null;

  return (
    <div className="onb-shell" role="dialog" aria-modal="true" aria-labelledby="onb-title">
      <div className="onb-backdrop" />
      <div className="onb-modal">
        <div className="onb-head">
          <div className="onb-eyebrow">Bem-vindo</div>
          <h1 id="onb-title" className="onb-title">
            Notícias verificadas,<br />no seu ritmo.
          </h1>
          <p className="onb-sub">
            Escolha as áreas que você quer acompanhar. Todas as matérias são cruzadas entre
            fontes independentes e recebem uma pontuação de confiabilidade.
          </p>
        </div>

        <div className="onb-body">
          <div className="onb-count">
            <span>Selecione ao menos 3 áreas</span>
            <span className={cx("onb-count__num", selected.size >= 3 && "ok")}>
              {selected.size} / {CATEGORIAS.length}
            </span>
          </div>

          <div className="onb-grid">
            {CATEGORIAS.map((cat) => {
              const on = selected.has(cat.id);
              return (
                <button
                  key={cat.id}
                  className={cx("onb-chip", on && "onb-chip--on")}
                  onClick={() => toggle(cat.id)}
                  type="button"
                >
                  <span className="onb-chip__check">{on ? "✓" : ""}</span>
                  <span>{cat.nome}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="onb-foot">
          <div className="onb-meta">
            <span className="onb-meta__dot" />
            Metodologia aberta · baseada nos princípios da rede internacional de verificação
          </div>
          <button
            className="btn btn--primary"
            disabled={selected.size < 3}
            onClick={handleStart}
          >
            Abrir meu feed →
          </button>
        </div>
      </div>
    </div>
  );
}
