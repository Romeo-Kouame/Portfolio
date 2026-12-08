/** The site's mark: a torn receipt carrying the initials. */
export function Mark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <path d="M8 4h24v29l-3 3-3-3-3 3-3-3-3 3-3-3-3 3-3-3V4Z" fill="var(--paper)" />
      <path d="M12 11h16M12 15.5h10" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
      <text x="20" y="28.5" textAnchor="middle" fontFamily="var(--font-sans)" fontWeight="800" fontSize="10" letterSpacing="-0.2" fill="var(--stamp)">
        RK
      </text>
    </svg>
  );
}
