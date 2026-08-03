export default function StarRating({
  rating,
  size = "text-sm",
}: {
  rating: number;
  size?: string;
}) {
  const rounded = Math.round(Math.min(5, Math.max(0, rating)));

  return (
    <span className={`font-mono ${size}`} aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="text-safelight">{"★".repeat(rounded)}</span>
      <span className="text-border">{"★".repeat(5 - rounded)}</span>
    </span>
  );
}
