"use client";

import { Article } from "@/lib/types";
import { CredibilityBadge } from "./CredibilityBadge";
import { CATEGORY_MAP, COLOR_MAP } from "@/lib/categories";
import { formatDistanceToNow } from "@/lib/utils";
import { ExternalLink, Clock } from "lucide-react";
import Image from "next/image";

interface Props {
  article: Article;
}

export function NewsCard({ article }: Props) {
  const category = CATEGORY_MAP.get(article.category);
  const colors = category ? COLOR_MAP[category.color] : COLOR_MAP.slate;

  return (
    <article className="group flex flex-col bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-gray-200 hover:shadow-md transition-all duration-200">
      {/* Image */}
      {article.urlToImage && (
        <div className="relative h-44 overflow-hidden bg-gray-100 flex-shrink-0">
          <Image
            src={article.urlToImage}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized
          />
        </div>
      )}

      <div className="flex flex-col flex-1 p-5 gap-3">
        {/* Category + Credibility */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {category && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}
            >
              <span>{category.icon}</span>
              {category.label}
            </span>
          )}
          <CredibilityBadge credibility={article.credibility} compact />
        </div>

        {/* Title */}
        <h2 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-3 group-hover:text-gray-700 transition-colors">
          {article.title}
        </h2>

        {/* Description */}
        {article.description && (
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-50 gap-2 flex-wrap">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-gray-700">{article.source.name}</span>
            <span className="flex items-center gap-1 text-[11px] text-gray-400">
              <Clock size={10} />
              {formatDistanceToNow(article.publishedAt)}
            </span>
          </div>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-800 transition-colors"
          >
            Ler
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </article>
  );
}
