import Link from 'next/link';
import { CountUp } from '@/components/motion/CountUp';
import { Barcode, Receipt, ReceiptRow, ReceiptRule, Stamp } from '@/components/receipt/Receipt';
import { Icon } from '@/components/ui/Icon';
import type { SluggedProject } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { formatMonth, isoMonth, parseFigures, receiptRef, shortName, subtitle } from '@/lib/format';
import { localePath, pick } from '@/lib/i18n';
import type { Lang } from '@/lib/types';
import styles from './LeadReceipt.module.css';

interface Props {
  project: SluggedProject;
  lang: Lang;
  className?: string;
  /** The stamp lands once the receipt has finished printing. */
  slam?: boolean;
  headingLevel?: 'h2' | 'h3';
}

/** The full receipt of a project: figures, stack, status stamp and reference. */
export function LeadReceipt({ project, lang, className, slam = false, headingLevel: Heading = 'h2' }: Props) {
  const copy = getCopy(lang);
  const figures = parseFigures(project.figures, lang);
  const status = project.status ? copy.status[project.status] : '';
  const ref = receiptRef(project);
  const date = formatMonth(project.date, lang, copy.career.present);
  const sub = subtitle(project) || pick(project.domain, lang);

  return (
    <Receipt as="article" className={className} aria-labelledby={`lead-${project.slug}`}>
      <div className={styles.head}>
        <span>
          {copy.receipt.ref} {ref}
        </span>
        {date ? <time dateTime={isoMonth(project.date)}>{date}</time> : null}
      </div>

      <Heading id={`lead-${project.slug}`} className={styles.name}>
        {shortName(project)}
      </Heading>
      {sub ? <p className={styles.subtitle}>{sub}</p> : null}

      {figures.length > 0 ? (
        <>
          <ReceiptRule />
          <dl className={styles.figures}>
            {figures.map((figure) => (
              <div key={figure.label} className={styles.figure}>
                <dt className={styles.figureValue}>{slam ? <CountUp value={figure.value} delay={1900} /> : figure.value}</dt>
                <dd className={styles.figureLabel}>{figure.label}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}

      {project.tags && project.tags.length > 0 ? (
        <>
          <ReceiptRule />
          <p className={styles.stack}>
            <span className="visually-hidden">{copy.receipt.stack} : </span>
            {project.tags.join(' · ')}
          </p>
        </>
      ) : null}

      <ReceiptRule />
      <div className={styles.foot}>
        {status ? (
          <ReceiptRow label={copy.receipt.total} className={styles.statusRow}>
            <Stamp angle={-9} className={slam ? styles.stampSlam : undefined}>
              {status}
            </Stamp>
          </ReceiptRow>
        ) : null}
        <Link className={styles.link} href={localePath(lang, `/projets/${project.slug}`)}>
          {copy.hero.readCase}
          <Icon name="arrowRight" size={18} />
        </Link>
        <div className={styles.ref} aria-hidden="true">
          <Barcode value={ref} />
          <span>{ref}</span>
        </div>
      </div>
    </Receipt>
  );
}
