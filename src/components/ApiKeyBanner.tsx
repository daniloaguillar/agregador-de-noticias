"use client";

import { AlertCircle, X } from "lucide-react";
import { useState } from "react";

export function ApiKeyBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
      <AlertCircle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-amber-800">Configure sua chave de API</p>
        <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
          Para buscar notícias reais, adicione sua chave do{" "}
          <strong>NewsAPI</strong> (gratuito) e/ou{" "}
          <strong>The Guardian API</strong> (gratuito) no arquivo{" "}
          <code className="font-mono bg-amber-100 px-1 rounded">.env.local</code>.
        </p>
        <div className="mt-2 font-mono text-[11px] bg-amber-100 rounded-lg p-2 text-amber-900 space-y-0.5">
          <p>NEWS_API_KEY=sua_chave_aqui</p>
          <p>GUARDIAN_API_KEY=sua_chave_aqui</p>
          <p>GOOGLE_FACT_CHECK_API_KEY=sua_chave_aqui</p>
        </div>
        <div className="flex gap-3 mt-2 text-xs text-amber-700">
          <a
            href="https://newsapi.org/register"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-amber-900"
          >
            → Obter NewsAPI Key (grátis)
          </a>
          <a
            href="https://bonobo.capi.gutools.co.uk/register/developer"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-amber-900"
          >
            → Obter Guardian Key (grátis)
          </a>
        </div>
      </div>
      <button onClick={() => setDismissed(true)} className="text-amber-500 hover:text-amber-700 flex-shrink-0">
        <X size={14} />
      </button>
    </div>
  );
}
