import { Model, Piece, type BrickColor } from '@/components/brick/Model';
import { METHOD_STAGES } from '@/components/brick/scenes';
import styles from './Method.module.css';

interface Step {
  title: string;
  text: string;
  /** "Step 1 of 4", read out but not shown. */
  position: string;
  example?: string;
}

interface Props {
  title: string;
  exampleLabel?: string;
  steps: Step[];
}

/** The new pieces of each step, as the 1:1 call-out shows them. */
const CALLOUTS: { color: BrickColor; w: number; d: number; h: number; count: number }[] = [
  { color: 'plate', w: 4, d: 3, h: 1 / 3, count: 1 },
  { color: 'blue', w: 2, d: 4, h: 1, count: 2 },
  { color: 'red', w: 6, d: 2, h: 1, count: 2 },
  { color: 'yellow', w: 4, d: 2, h: 1, count: 1 },
];

/**
 * The method as four spreads of the book. One model is built across them:
 * each frame shows what is already there in ghost and its own new pieces
 * coming down along their arrows as the frame scrolls into view.
 */
export function Method({ title, exampleLabel, steps }: Props) {
  return (
    <section id="methode" className={styles.method} data-field="paper" data-studs="" data-defer="" aria-labelledby="method-title">
      <div className="container">
        <h2 id="method-title" className={styles.title}>
          {title}
        </h2>
        <ol className={styles.steps}>
          {steps.map((step, i) => {
            const callout = CALLOUTS[i % CALLOUTS.length];
            return (
              <li key={step.title} id={`etape-${i + 1}`} className={styles.step}>
                <div className={styles.frame}>
                  <span className={styles.numeral} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className={styles.callout} aria-hidden="true">
                    <Piece color={callout.color} w={callout.w} d={callout.d} h={callout.h} className={styles.calloutPiece} />
                    <span className={styles.calloutCount}>{callout.count}×</span>
                  </span>
                  <Model bricks={METHOD_STAGES[i % METHOD_STAGES.length]} unit={22} lift={2.2} play="scroll" className={styles.model} />
                </div>
                <h3 className={styles.stepTitle}>
                  <span className="visually-hidden">{step.position} : </span>
                  {step.title}
                </h3>
                <p className={styles.text}>{step.text}</p>
                {step.example ? (
                  <p className={styles.example}>
                    <strong>{exampleLabel}</strong> {step.example}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
