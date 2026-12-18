'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';

export interface SearchItem {
  key: string;
  label: string;
  /** Where it sits, said under its name. */
  where: string;
  go: () => void;
}

// « Expérience » is found by « experience »: accents and capitals do not count.
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Jumps to a section, a screen or a project by its name. */
export function AdminSearch({ items }: { items: SearchItem[] }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(false);
  const words = plain(query.trim());
  const found = words ? items.filter((item) => plain(`${item.label} ${item.where}`).includes(words)).slice(0, 7) : [];
  const expanded = shown && words.length > 0;

  const pick = (item: SearchItem | undefined) => {
    if (!item) return;
    setQuery('');
    setShown(false);
    item.go();
  };

  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setShown(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((n) => (found.length ? (n + step + found.length) % found.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(found[active]);
    } else if (event.key === 'Escape') {
      if (query) setQuery('');
      setShown(false);
    }
  };

  return (
    <div className="admin-find" role="search">
      <Icon name="search" size={18} />
      <input
        type="search"
        role="combobox"
        aria-label="Rechercher une section ou un projet"
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={expanded && found[active] ? `${id}-${found[active].key}` : undefined}
        placeholder="Rechercher une section, un projet…"
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
          setShown(true);
        }}
        onFocus={() => setShown(true)}
        onBlur={() => setShown(false)}
        onKeyDown={onKey}
      />
      <ul id={`${id}-list`} role="listbox" aria-label="Résultats" className="admin-find--list" hidden={!expanded}>
        {found.length > 0 ? (
          found.map((item, i) => (
            <li
              key={item.key}
              id={`${id}-${item.key}`}
              role="option"
              aria-selected={i === active}
              // Chosen before the field loses focus and closes the list.
              onPointerDown={(event) => {
                event.preventDefault();
                pick(item);
              }}
              onPointerEnter={() => setActive(i)}
            >
              <strong>{item.label}</strong>
              <span>{item.where}</span>
            </li>
          ))
        ) : (
          <li className="admin-find--none" role="option" aria-selected={false} aria-disabled="true">
            Rien ne correspond
          </li>
        )}
      </ul>
    </div>
  );
}
