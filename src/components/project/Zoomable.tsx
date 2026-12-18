'use client';

import { type ReactNode, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import styles from './Zoomable.module.css';

interface Props {
  children: ReactNode;
  label: string;
  closeLabel: string;
}

/** A screenshot that opens full screen: a click, Enter or Space opens it; Escape, a click or a swipe closes it. */
export function Zoomable({ children, label, closeLabel }: Props) {
  const frame = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const startY = useRef<number | null>(null);
  const [shown, setShown] = useState<{ src: string; alt: string } | null>(null);

  const open = () => {
    const image = frame.current?.querySelector('img');
    if (!image) return;
    // The largest file the browser already chose for this screen.
    setShown({ src: image.currentSrc || image.src, alt: image.alt });
    dialog.current?.showModal();
  };

  const close = () => dialog.current?.close();

  return (
    <>
      <button ref={frame} type="button" className={styles.frame} onClick={open} aria-haspopup="dialog">
        {children}
        {/* The name is the image's own description, then what the button does. */}
        <span className="visually-hidden">{label}</span>
        <span className={styles.hint} aria-hidden="true">
          <Icon name="plus" size={18} />
        </span>
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={shown?.alt || label}
        onClick={close}
        onClose={() => frame.current?.focus()}
        onTouchStart={(event) => {
          startY.current = event.touches[0]?.clientY ?? null;
        }}
        onTouchEnd={(event) => {
          const from = startY.current;
          const to = event.changedTouches[0]?.clientY;
          startY.current = null;
          // A firm swipe up or down puts the screenshot away, as in a phone gallery.
          if (from !== null && to !== undefined && Math.abs(to - from) > 80) close();
        }}
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- the file is already in the cache, at the size the page chose.
          <img className={styles.image} src={shown.src} alt={shown.alt} />
        ) : null}
        <button type="button" className={styles.close} onClick={close} aria-label={closeLabel} autoFocus>
          <Icon name="close" size={22} />
        </button>
      </dialog>
    </>
  );
}
