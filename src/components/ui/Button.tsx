import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'outline';

interface Common {
  variant?: ButtonVariant;
  size?: 'default' | 'small';
  block?: boolean;
  children: ReactNode;
}

export function buttonClass({ variant = 'primary', size = 'default', block = false }: Omit<Common, 'children'>, extra?: string): string {
  return [styles.button, styles[variant], size === 'small' ? styles.small : '', block ? styles.block : '', extra || ''].filter(Boolean).join(' ');
}

type LinkProps = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** A link styled as a button. Internal paths use client navigation. */
export function ButtonLink({ variant, size, block, className, href, children, ...rest }: LinkProps) {
  const cls = buttonClass({ variant, size, block }, className);
  const isInternal = href.startsWith('/') && !href.startsWith('//') && !rest.download && !/\.[a-z0-9]+$/i.test(href);
  if (isInternal) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...rest}>
      {children}
      {/* Said, not shown: the arrow already tells the eye. The words come from the CSS, in the page's language. */}
      {rest.target === '_blank' ? <span className="new-tab" /> : null}
    </a>
  );
}

type NativeButtonProps = Common & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant, size, block, className, children, type = 'button', ...rest }: NativeButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, block }, className)} {...rest}>
      {children}
    </button>
  );
}
