"use client";

import { Category } from "@/lib/types";
import { CATEGORIES, COLOR_MAP } from "@/lib/categories";
import { Check } from "lucide-react";

interface Props {
  selected: Category[];
  onToggle: (category: Category) => void;
}

export function CategorySelector({ selected, onToggle }: Props) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {CATEGORIES.map((cat) => {
        const isSelected = selected.includes(cat.id);
        const colors = COLOR_MAP[cat.color];

        return (
          <button
            key={cat.id}
            onClick={() => onToggle(cat.id)}
            className={`relative flex flex-col items-start gap-2 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
              isSelected
                ? `${colors.bg} ${colors.border} ${colors.text} shadow-sm`
                : "bg-white border-gray-100 text-gray-600 hover:border-gray-200 hover:bg-gray-50"
            }`}
          >
            {isSelected && (
              <span
                className={`absolute top-3 right-3 flex items-center justify-center w-5 h-5 rounded-full ${colors.dot}`}
              >
                <Check size={11} strokeWidth={3} className="text-white" />
              </span>
            )}

            <span className="text-2xl leading-none">{cat.icon}</span>

            <div>
              <p className="text-sm font-semibold leading-tight">{cat.label}</p>
              <p
                className={`text-xs mt-0.5 leading-snug ${
                  isSelected ? "opacity-80" : "text-gray-400"
                }`}
              >
                {cat.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
