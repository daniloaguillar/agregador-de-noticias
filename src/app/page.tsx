"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Category } from "@/lib/types";
import { CategorySelector } from "@/components/CategorySelector";
import { ShieldCheck, ArrowRight, Newspaper } from "lucide-react";

const STORAGE_KEY = "agrega_news_categories";

export default function OnboardingPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<Category[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const cats = JSON.parse(saved) as Category[];
        if (cats.length > 0) {
          router.push(`/feed?categories=${cats.join(",")}`);
        }
      } catch {
        // ignore
      }
    }
  }, [router]);

  function toggleCategory(category: Category) {
    setSelected((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  }

  function handleStart() {
    if (selected.length === 0) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    router.push(`/feed?categories=${selected.join(",")}`);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-4 py-4 flex items-center gap-2">
        <span className="text-xl">📰</span>
        <span className="font-bold text-gray-900 tracking-tight">
          Agrega<span className="text-blue-600">News</span>
        </span>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl space-y-8">
          {/* Hero */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium px-3 py-1.5 rounded-full">
              <ShieldCheck size={13} />
              Notícias verificadas de fontes confiáveis
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-tight">
              Suas notícias,
              <br />
              <span className="text-blue-600">do seu jeito</span>
            </h1>
            <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
              Escolha os temas que importam para você. Agregamos apenas fontes com alto padrão editorial e sistema de fact-checking integrado.
            </p>
          </div>

          {/* How it works */}
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { icon: <Newspaper size={16} />, label: "Fontes curadas", desc: "Reuters, BBC, AP e mais" },
              { icon: <ShieldCheck size={16} />, label: "Fact-checking", desc: "Google Fact Check integrado" },
              { icon: <span className="text-base">🎯</span>, label: "Personalizado", desc: "Apenas o que te interessa" },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl border border-gray-100">
                <div className="text-gray-500">{item.icon}</div>
                <p className="text-xs font-semibold text-gray-700">{item.label}</p>
                <p className="text-[11px] text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Category selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-gray-900">
                Escolha suas categorias
              </p>
              {selected.length > 0 && (
                <span className="text-xs text-gray-500">
                  {selected.length} selecionada{selected.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>
            <CategorySelector selected={selected} onToggle={toggleCategory} />
          </div>

          {/* CTA */}
          <button
            onClick={handleStart}
            disabled={selected.length === 0}
            className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-6 py-3.5 rounded-xl transition-all duration-200 disabled:cursor-not-allowed"
          >
            {selected.length === 0 ? (
              "Selecione ao menos uma categoria"
            ) : (
              <>
                Ver minhas notícias
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
