"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReviewForm({
  productId,
  initialRating,
  initialComment,
}: {
  productId: string;
  initialRating?: number;
  initialComment?: string;
}) {
  const [rating, setRating] = useState(initialRating ?? 0);
  const [comment, setComment] = useState(initialComment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Pick a star rating first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, comment }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Couldn't submit your review.");
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border border-border p-4">
      <p className="font-mono text-xs text-muted">
        {initialRating ? "UPDATE YOUR REVIEW" : "LEAVE A REVIEW"}
      </p>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => setRating(n)}
            className={`text-xl leading-none ${n <= rating ? "text-safelight" : "text-border"}`}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your thoughts on this frame…"
        rows={3}
        className="bg-surface border border-border px-3 py-2 text-sm focus:outline-none focus:border-safelight"
      />
      {error && <p className="text-filmred font-mono text-xs">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="self-start font-mono text-xs px-4 py-2 bg-safelight text-darkroom hover:bg-ink transition-colors disabled:opacity-50"
      >
        {submitting ? "SAVING…" : initialRating ? "UPDATE REVIEW" : "SUBMIT REVIEW"}
      </button>
    </form>
  );
}
