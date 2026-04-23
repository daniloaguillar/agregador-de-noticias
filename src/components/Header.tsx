"use client";

import Link from "next/link";
import { Category } from "@/lib/types";
import { CATEGORIES, COLOR_MAP } from "@/lib/categories";
import { Settings2, RefreshCw } from "lucide-react";

interface Props {
  activeCategory: Category | "all";
  onCategoryChange: (category: Category | "all") => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function Header({ activeCategory, onCategoryChange, onRefresh, loading }: Props) {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top bar */}
        <div className="flex items-center justify-between h-14">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">📰</span>
            <span className="font-bold text-gray-900 text-sm tracking-tight">
              Agrega<span className="text-blue-600">News</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              Atualizar
            </button>

            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-50"
            >
              <Settings2 size={13} />
              Categorias
            </Link>
          </div>
        </div>

        {/* Category filter tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 scrollbar-none">
          <button
            onClick={() => onCategoryChange("all")}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeCategory === "all"
                ? "bg-gray-900 text-white"
                : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            Todas
          </button>

          {CATEGORIES.map((cat) => {
            const colors = COLOR_MAP[cat.color];
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onCategoryChange(cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  isActive
                    ? `${colors.bg} ${colors.text} ${colors.border}`
                    : "text-gray-500 border-transparent hover:bg-gray-50"
                }`}
              >
                <span>{cat.icon}</span>
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
