"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteProductButton({ productId }: { productId: string }) {
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this product?")) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Couldn't delete this product.");
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleting}
      className="font-mono text-xs text-muted hover:text-filmred transition-colors disabled:opacity-50"
    >
      {deleting ? "…" : "DELETE"}
    </button>
  );
}
