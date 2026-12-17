import { drawFigure, type FigureName } from '@/lib/flight/figures';
import styles from './FlockFigure.module.css';

/** A still flight holding a shape; its groups drift apart when the parent is pointed at. */
export function FlockFigure({ name, count, className }: { name: FigureName; count?: number; className?: string }) {
  return (
    <svg className={[styles.figure, className].filter(Boolean).join(' ')} viewBox="0 0 400 260" aria-hidden="true" focusable="false">
      {drawFigure(name, count).map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
