"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

export default function SearchFilterBar({
  categories,
  activeCategory,
  q,
}: {
  categories: string[];
  activeCategory?: string;
  q?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(q ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function updateParams(next: { q?: string; category?: string }) {
    const params = new URLSearchParams(searchParams.toString());

    if ("q" in next) {
      if (next.q) params.set("q", next.q);
      else params.delete("q");
    }
    if ("category" in next) {
      if (next.category) params.set("category", next.category);
      else params.delete("category");
    }

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    setValue(next);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => updateParams({ q: next }), 300);
  }

  function selectCategory(cat?: string) {
    updateParams({ category: cat === activeCategory ? undefined : cat });
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-8">
      <input
        type="text"
        value={value}
        onChange={handleChange}
        placeholder="SEARCH THE CATALOG…"
        className="w-full md:w-64 bg-surface border border-border px-3 py-2 font-mono text-sm focus:outline-none focus:border-safelight"
      />
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => selectCategory(undefined)}
          className={`font-mono text-xs px-3 py-1.5 border transition-colors ${
            !activeCategory
              ? "border-safelight text-safelight"
              : "border-border text-muted hover:text-ink"
          }`}
        >
          ALL
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => selectCategory(c)}
            className={`font-mono text-xs px-3 py-1.5 border uppercase transition-colors ${
              activeCategory === c
                ? "border-safelight text-safelight"
                : "border-border text-muted hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
