import { ViewTransition, type ReactNode } from 'react';

/** The old page dims, the new one opens like a rising sun (globals.css). */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
