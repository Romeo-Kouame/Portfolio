import { when } from './when';

/** Offers work left unpublished last time. */
export function DraftFound({ at, what, onTake, onDrop }: { at: string; what: string; onTake: () => void; onDrop: () => void }) {
  return (
    <div className="admin-list-item admin-list-item--new">
      <p>
        Un travail non publié a été retrouvé ({what}, {when(at)}).
      </p>
      <div className="admin-editor--actions">
        <button type="button" className="admin-btn" onClick={onTake}>
          Reprendre
        </button>
        <button type="button" className="admin-link-btn" onClick={onDrop}>
          Jeter
        </button>
      </div>
    </div>
  );
}
