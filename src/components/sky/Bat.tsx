/** One bat, used to count things. */
export function Bat({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.55} viewBox="-10 -5 20 11" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M0-1.500 1-3.200 1.400-1.500 4.600-4 10-1q-2.800-.2-3.400 2-1.900-1-3.100 1Q2 1.200 0 5-2 1.200-3.500 2q-1.200-2-3.100-1-.6-2.200-3.400-2l5.400-3 3.200 2.500.4-1.700Z" />
    </svg>
  );
}
