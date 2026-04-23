"use client";

import { CredibilityInfo } from "@/lib/types";
import { ShieldCheck, ShieldAlert, ShieldOff, Shield } from "lucide-react";

interface Props {
  credibility: CredibilityInfo;
  compact?: boolean;
}

const CONFIG = {
  high: {
    icon: ShieldCheck,
    classes: "text-emerald-700 bg-emerald-50 border-emerald-200",
    dot: "bg-emerald-500",
  },
  medium: {
    icon: ShieldAlert,
    classes: "text-amber-700 bg-amber-50 border-amber-200",
    dot: "bg-amber-500",
  },
  low: {
    icon: ShieldOff,
    classes: "text-red-700 bg-red-50 border-red-200",
    dot: "bg-red-500",
  },
  unknown: {
    icon: Shield,
    classes: "text-gray-500 bg-gray-50 border-gray-200",
    dot: "bg-gray-400",
  },
};

export function CredibilityBadge({ credibility, compact = false }: Props) {
  const cfg = CONFIG[credibility.level];
  const Icon = cfg.icon;

  if (compact) {
    return (
      <span
        title={`${credibility.label} (${Math.round(credibility.score * 100)}%)`}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
        {credibility.label}
      </span>
    );
  }

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${cfg.classes}`}>
      <Icon size={14} strokeWidth={2} />
      <span className="text-xs font-medium">{credibility.label}</span>
      <span className="text-xs opacity-70">· {Math.round(credibility.score * 100)}%</span>
    </div>
  );
}
