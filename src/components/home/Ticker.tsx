import styles from './Ticker.module.css';

/** The kiosk's scrolling LED band. The second copy only closes the loop. */
export function Ticker({ items, label }: { items: string[]; label: string }) {
  const group = (hidden: boolean) => (
    <ul className={styles.group} aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className={styles.item}>
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <section className={styles.ticker} aria-label={label}>
      <div className={styles.track}>
        {group(false)}
        {group(true)}
      </div>
    </section>
  );
}
