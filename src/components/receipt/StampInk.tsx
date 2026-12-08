/**
 * The ink of the rubber stamp: a displacement filter that roughens every
 * edge, as if the stamp had been pressed by hand. Defined once per page.
 */
export function StampInk() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <filter id="stamp-ink" x="-15%" y="-25%" width="130%" height="150%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="grain" />
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="1" seed="3" result="pressure" />
        <feColorMatrix in="pressure" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.45" result="pressureMask" />
        <feComposite in="rough" in2="pressureMask" operator="in" />
      </filter>
    </svg>
  );
}
