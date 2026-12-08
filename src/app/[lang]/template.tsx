'use client';

import { useEffect, useState, type ReactNode } from 'react';

// The first page loads with its own entrance; later navigations raise the
// counter's shutter before the new page.
let navigated = false;

export default function Template({ children }: { children: ReactNode }) {
  const [animate] = useState(() => navigated);
  useEffect(() => {
    navigated = true;
  }, []);

  if (!animate) return <>{children}</>;
  return (
    <>
      <div className="page-shutter" aria-hidden="true" />
      <div className="page-enter">{children}</div>
    </>
  );
}
