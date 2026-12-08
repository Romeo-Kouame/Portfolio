import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Receipt, ReceiptRow, ReceiptRule, Stamp } from '@/components/receipt/Receipt';
import { Icon } from '@/components/ui/Icon';
import type { SluggedProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { formatMonth, isoMonth, receiptRef, shortName } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import { canOptimize } from '@/lib/image';
import type { Lang } from '@/lib/types';
import styles from './ProjectReceipt.module.css';

interface Props {
  project: SluggedProject;
  lang: Lang;
  /** Small rotation, so a wall of receipts reads as pinned by hand. */
  tilt?: number;
  headingLevel?: 'h2' | 'h3';
}

export function ProjectReceipt({ project, lang, tilt = 0, headingLevel: Heading = 'h3' }: Props) {
  const copy = getCopy(lang);
  const status = project.status ? copy.status[project.status] : '';
  const date = formatMonth(project.date, lang, copy.career.present);
  const proof = pick(project.proof, lang);
  const domain = pick(project.domain, lang);

  return (
    <Receipt as="article" className={styles.card} style={{ '--tilt': `${tilt}deg` } as CSSProperties}>
      <div className={styles.head}>
        <span>
          {copy.receipt.ref} {receiptRef(project)}
        </span>
        {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
      </div>

      <div className={styles.titleRow}>
        {project.logoUrl ? (
          <Image className={styles.logo} src={project.logoUrl} alt="" width={80} height={80} unoptimized={!canOptimize(project.logoUrl)} />
        ) : null}
        <Heading className={styles.name}>
          <Link className={styles.link} href={localePath(lang, `/projets/${project.slug}`)}>
            {shortName(project)}
          </Link>
        </Heading>
      </div>
      {domain ? <p className={styles.domain}>{domain}</p> : null}
      {project.projectDesc ? <p className={styles.desc}>{pick(project.projectDesc, lang)}</p> : null}

      {project.tags && project.tags.length > 0 ? (
        <>
          <ReceiptRule />
          <ul className={styles.tags} aria-label={copy.receipt.stack}>
            {project.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </>
      ) : null}

      {proof ? (
        <ReceiptRow label={copy.receipt.proof} className={styles.proof}>
          {proof}
        </ReceiptRow>
      ) : null}

      <ReceiptRule />
      <div className={styles.foot}>
        <span className={styles.open} aria-hidden="true">
          {copy.projects.open}
          <Icon name="arrowRight" size={16} />
        </span>
        {status ? <Stamp angle={-6}>{status}</Stamp> : null}
      </div>
    </Receipt>
  );
}
