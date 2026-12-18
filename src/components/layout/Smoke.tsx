import styles from './Smoke.module.css';

/**
 * Slow smoke behind the whole site: a few soft clouds drifting, made of
 * gradients only (no video, nothing to download). Still when motion is off.
 */
export function Smoke() {
  return (
    <div className={styles.smoke} aria-hidden="true" data-print="hide" data-backdrop-layer="">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
