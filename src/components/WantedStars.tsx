export default function WantedStars({ impact, label }: { impact: number; label?: string }) {
  return (
    <span role="img" aria-label={label ?? `${impact}/5`} className="inline-flex items-center gap-0.5" title={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"
          fill={i <= impact ? "#FF3B3B" : "none"} stroke={i <= impact ? "#FF3B3B" : "#A99BC4"} strokeWidth="1.6">
          <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.3l6.5-.9z" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}
