"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  imageUrl: "",
  stock: "20",
};

export default function AdminProductForm() {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  function update(field: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: parseFloat(form.price),
          stock: parseInt(form.stock, 10),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Couldn't create the product.");
      }
      setForm(emptyForm);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4 border border-border p-5">
      <div className="md:col-span-2">
        <label className="font-mono text-xs text-muted block mb-1.5">NAME</label>
        <input
          required
          value={form.name}
          onChange={(e) => update("name", e.target.value)}
          className="w-full bg-surface border border-border px-3 py-2 focus:outline-none focus:border-safelight"
        />
      </div>
      <div className="md:col-span-2">
        <label className="font-mono text-xs text-muted block mb-1.5">DESCRIPTION</label>
        <textarea
          required
          rows={2}
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          className="w-full bg-surface border border-border px-3 py-2 focus:outline-none focus:border-safelight"
        />
      </div>
      <div>
        <label className="font-mono text-xs text-muted block mb-1.5">CATEGORY</label>
        <input
          required
          value={form.category}
          onChange={(e) => update("category", e.target.value)}
          className="w-full bg-surface border border-border px-3 py-2 focus:outline-none focus:border-safelight"
        />
      </div>
      <div>
        <label className="font-mono text-xs text-muted block mb-1.5">PRICE (USD)</label>
        <input
          required
          type="number"
          step="0.01"
          min="0"
          value={form.price}
          onChange={(e) => update("price", e.target.value)}
          className="w-full bg-surface border border-border px-3 py-2 focus:outline-none focus:border-safelight"
        />
      </div>
      <div>
        <label className="font-mono text-xs text-muted block mb-1.5">STOCK</label>
        <input
          required
          type="number"
          min="0"
          value={form.stock}
          onChange={(e) => update("stock", e.target.value)}
          className="w-full bg-surface border border-border px-3 py-2 focus:outline-none focus:border-safelight"
        />
      </div>
      <div>
        <label className="font-mono text-xs text-muted block mb-1.5">IMAGE URL (optional)</label>
        <input
          value={form.imageUrl}
          onChange={(e) => update("imageUrl", e.target.value)}
          placeholder="Leave blank for a placeholder"
          className="w-full bg-surface border border-border px-3 py-2 focus:outline-none focus:border-safelight"
        />
        <p className="font-mono text-[11px] text-muted mt-1">
          Must be a picsum.photos URL, or leave blank — other hosts aren&apos;t allowed by next.config.
        </p>
      </div>

      {error && <p className="md:col-span-2 text-filmred font-mono text-xs">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="md:col-span-2 self-start font-mono text-sm px-6 py-3 bg-safelight text-darkroom hover:bg-ink transition-colors disabled:opacity-50"
      >
        {submitting ? "ADDING…" : "ADD PRODUCT"}
      </button>
    </form>
  );
}
