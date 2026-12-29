'use client';

import { useState, type CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { topicName } from '@/lib/contact';
import { slugify } from '@/lib/format';
import { type Source, SOURCE_NAMES } from '@/lib/sources';
import type { Counts, Message } from './adminApi';
import { listOf, plural, entriesOf } from './AdminViews';
import { missingAlt, missingEnglish } from './checks';
import { PROJECT_CHECKS, projectGaps, sectionConfigs } from './sectionConfigs';

type Period = 'week' | 'month' | 'year';

const PERIODS: { key: Period; label: string; span: string; days: number }[] = [
  { key: 'week', label: '7 jours', span: 'par jour, sur les 7 derniers jours', days: 7 },
  { key: 'month', label: '30 jours', span: 'par jour, sur les 30 derniers jours', days: 30 },
  { key: 'year', label: '12 mois', span: 'par mois, sur les 12 derniers mois', days: 365 },
];

// Days are counted in UTC, which is Abidjan's time all year.
const UTC = { timeZone: 'UTC' } as const;
const WEEKDAY = new Intl.DateTimeFormat('fr-FR', { ...UTC, weekday: 'short' });
const DAY_LONG = new Intl.DateTimeFormat('fr-FR', { ...UTC, weekday: 'long', day: 'numeric', month: 'long' });
const DAY_SHORT = new Intl.DateTimeFormat('fr-FR', { ...UTC, day: 'numeric', month: 'short' });
const MONTH_SHORT = new Intl.DateTimeFormat('fr-FR', { ...UTC, month: 'short' });
const MONTH = new Intl.DateTimeFormat('fr-FR', { ...UTC, month: 'long' });
const MONTH_LONG = new Intl.DateTimeFormat('fr-FR', { ...UTC, month: 'long', year: 'numeric' });
const RANGE = new Intl.DateTimeFormat('fr-FR', { ...UTC, day: 'numeric', month: 'short', year: 'numeric' });
const RECEIVED = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const NUMBER = new Intl.NumberFormat('fr-FR');

const dayKey = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: Date, n: number) => new Date(date.getTime() + n * 86_400_000);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const sumOf = (days: Record<string, number>, from: Date, to: Date) => {
  const [low, high] = [dayKey(from), dayKey(to)];
  return Object.entries(days).reduce((sum, [key, n]) => (key >= low && key <= high ? sum + n : sum), 0);
};

interface Bin {
  key: string;
  label: string;
  long: string;
  visits: number;
  cvs: number;
  now: boolean;
}

/** One bar per day of the period, or per month over a year. */
function binsFor(period: Period, counts: Counts, today: Date): Bin[] {
  if (period === 'year') {
    return Array.from({ length: 12 }, (_, i) => {
      const month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11 + i, 1));
      const prefix = month.toISOString().slice(0, 7);
      const total = (days: Record<string, number>) => Object.entries(days).reduce((sum, [key, n]) => (key.startsWith(prefix) ? sum + n : sum), 0);
      return {
        key: prefix,
        label: MONTH_SHORT.format(month),
        long: capital(MONTH_LONG.format(month)),
        visits: total(counts.days),
        cvs: total(counts.cvDays),
        now: i === 11,
      };
    });
  }
  const length = period === 'week' ? 7 : 30;
  return Array.from({ length }, (_, i) => {
    const day = addDays(today, i - length + 1);
    const key = dayKey(day);
    return {
      key,
      label: period === 'week' ? WEEKDAY.format(day) : String(day.getUTCDate()),
      long: capital(DAY_LONG.format(day)),
      visits: counts.days[key] || 0,
      cvs: counts.cvDays[key] || 0,
      now: i === length - 1,
    };
  });
}

/** Round steps for the axis: 1, 2 or 5 times a power of ten, four of them. */
function axisFor(max: number): number[] {
  const raw = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= raw) || raw;
  return [0, 1, 2, 3, 4].map((n) => n * step);
}

function VisitsChart({ bins, span, started, foot }: { bins: Bin[]; span: string; started: boolean; foot: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const ticks = axisFor(Math.max(...bins.map((bin) => bin.visits)));
  const top = ticks[ticks.length - 1];
  const empty = bins.every((bin) => bin.visits === 0);
  // Thirty days are too many labels: one in five, and the last.
  const labelled = (i: number) => bins.length <= 12 || i % 5 === 4 || i === bins.length - 1;

  return (
    <section className="admin-card admin-card--chart" aria-labelledby="admin-chart-title">
      <header className="admin-card--head">
        <div>
          <h3 id="admin-chart-title">Visites</h3>
          <p className="admin-card--sub">{capital(span)}</p>
        </div>
        <button type="button" className="admin-round" aria-pressed={asTable} onClick={() => setAsTable((on) => !on)}>
          <Icon name="list" size={18} />
          <span className="visually-hidden">Voir les chiffres</span>
        </button>
      </header>

      {asTable ? (
        <div className="admin-table-wrap">
          <table className="admin-table admin-table--numbers">
            <caption className="visually-hidden">Visites et CV téléchargés, {span}</caption>
            <thead>
              <tr>
                <th scope="col">{bins.length === 12 ? 'Mois' : 'Jour'}</th>
                <th scope="col">Visites</th>
                <th scope="col">CV téléchargés</th>
              </tr>
            </thead>
            <tbody>
              {[...bins].reverse().map((bin) => (
                <tr key={bin.key}>
                  <th scope="row">{bin.long}</th>
                  <td>{NUMBER.format(bin.visits)}</td>
                  <td>{NUMBER.format(bin.cvs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-chart" style={{ '--bins': bins.length } as CSSProperties}>
          <div className="admin-chart--axis" aria-hidden="true">
            {[...ticks].reverse().map((tick) => (
              <span key={tick}>{NUMBER.format(tick)}</span>
            ))}
          </div>
          <ol className="admin-chart--bars" aria-label={`Visites, ${span}`}>
            {bins.map((bin, i) => (
              <li
                key={bin.key}
                data-now={bin.now ? '' : undefined}
                data-hover={hover === i ? '' : undefined}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover((current) => (current === i ? null : current))}
              >
                <span className="admin-chart--bar" style={{ '--h': bin.visits / top } as CSSProperties} aria-hidden="true" />
                <span className="admin-chart--label" aria-hidden="true">
                  {labelled(i) ? bin.label : ''}
                </span>
                <span className={hover === i ? 'admin-chart--tip' : 'visually-hidden'}>
                  <strong>{plural(bin.visits, 'visite')}</strong> {bin.long}
                </span>
              </li>
            ))}
          </ol>
          {empty ? (
            <p className="admin-chart--empty">
              {started
                ? 'Aucune visite sur cette période.'
                : 'Les visites sont comptées jour par jour depuis cette version : les barres se rempliront au fil des jours.'}
            </p>
          ) : null}
        </div>
      )}
      {foot ? <p className="admin-card--foot">{foot}</p> : null}
    </section>
  );
}

function WeekStrip({ today, messages, picked, onPick }: { today: Date; messages: Message[]; picked: string | null; onPick: (key: string | null) => void }) {
  const [shift, setShift] = useState(0);
  const center = addDays(today, shift);
  const days = [-2, -1, 0, 1, 2].map((n) => addDays(center, n));
  const perDay = messages.reduce<Record<string, number>>((map, message) => {
    const key = dayKey(new Date(message.at));
    map[key] = (map[key] || 0) + 1;
    return map;
  }, {});
  const todayKey = dayKey(today);

  return (
    <div className="admin-week">
      <div className="admin-week--head">
        <button type="button" className="admin-round admin-round--plain" onClick={() => setShift((n) => n - 5)} aria-label="Jours précédents">
          <Icon name="caretLeft" size={18} />
        </button>
        <p>{capital(MONTH_LONG.format(center))}</p>
        <button type="button" className="admin-round admin-round--plain" onClick={() => setShift((n) => n + 5)} aria-label="Jours suivants">
          <Icon name="caretRight" size={18} />
        </button>
      </div>
      <ol className="admin-week--days">
        {days.map((day) => {
          const key = dayKey(day);
          const count = perDay[key] || 0;
          return (
            <li key={key}>
              <button
                type="button"
                aria-pressed={picked === key}
                data-today={key === todayKey ? '' : undefined}
                onClick={() => onPick(picked === key ? null : key)}
              >
                <span>{WEEKDAY.format(day).replace('.', '')}</span>
                <strong>{day.getUTCDate()}</strong>
                <span className="admin-week--count" data-zero={count ? undefined : ''}>
                  {count || ''}
                </span>
                {/* The name read aloud starts with what is shown, then says the rest. */}
                <span className="visually-hidden">
                  {count ? (count > 1 ? ' messages' : ' message') : ' aucun message'}, {MONTH.format(day)}
                  {key === todayKey ? ', aujourd’hui' : ''}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function AdminHome({
  content,
  counts,
  messages,
  messagesError,
  open,
  onAdd,
  onDraft,
  onRefresh,
}: {
  content: Record<string, unknown>;
  counts: Counts | null;
  messages: Message[] | null;
  messagesError: string;
  open: (key: string) => void;
  onAdd: () => void;
  /** Opens the projects on the form that prepares a sheet from links. */
  onDraft: () => void;
  onRefresh: () => void;
}) {
  const [period, setPeriod] = useState<Period>('week');
  const [picked, setPicked] = useState<string | null>(null);
  // Read once: the dashboard describes the moment it was opened.
  const [today] = useState(() => new Date());

  const span = PERIODS.find((item) => item.key === period) || PERIODS[0];
  const from = addDays(today, -span.days + 1);
  const projects = listOf(content, 'projects').filter((item) => !item.archived);
  const incomplete = projects.filter((item) => projectGaps(item).length > 0);
  const points = projects.length * PROJECT_CHECKS.length;
  const filled = projects.reduce((sum, item) => sum + PROJECT_CHECKS.filter((check) => check.done(item)).length, 0);
  const share = points ? Math.round((filled / points) * 100) : 0;
  const all = messages || [];
  const unread = all.filter((message) => !message.read).length;

  const visitsNow = counts ? sumOf(counts.days, from, today) : 0;
  const visitsBefore = counts ? sumOf(counts.days, addDays(from, -span.days), addDays(from, -1)) : 0;
  const cvNow = counts ? sumOf(counts.cvDays, from, today) : 0;
  const change = visitsBefore > 0 ? Math.round(((visitsNow - visitsBefore) / visitsBefore) * 100) : null;
  const started = Boolean(counts && Object.keys(counts.days).length > 0);

  const shown = (picked ? all.filter((message) => dayKey(new Date(message.at)) === picked) : all).slice(0, 5);
  const sources = counts
    ? Object.entries(counts.sources)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
    : [];
  // Counted since the start, one visit per person and half-day.
  const origins = sources.length
    ? `D’où viennent les visites, depuis le début : ${sources.map(([source, n]) => `${SOURCE_NAMES[source as Source] || source} ${NUMBER.format(n)}`).join(', ')}.`
    : '';

  const opened = projects
    .map((item) => {
      const name = String(item.projectName || '');
      return { name: name.split(' — ')[0], count: counts?.projects[slugify(name)] || 0 };
    })
    .sort((a, b) => b.count - a.count);
  const mostOpened = opened[0]?.count || 0;

  const untranslated = Object.keys(sectionConfigs)
    .map((key) => ({ key, count: entriesOf(content, key).filter((entry) => missingEnglish(sectionConfigs[key].fields, entry).length > 0).length }))
    .filter((section) => section.count > 0);
  const undescribed = projects.reduce((sum, item) => sum + missingAlt(sectionConfigs.projects.fields, item), 0);
  const empty = Object.keys(sectionConfigs).filter((key) => sectionConfigs[key].kind === 'list' && listOf(content, key).length === 0);
  const todo: { key: string; title: string; note: string; to: string }[] = [
    ...(incomplete.length > 0
      ? [
          {
            key: 'projects',
            title: plural(incomplete.length, 'fiche projet incomplète', 'fiches projets incomplètes'),
            note: incomplete
              .slice(0, 3)
              .map((item) => String(item.projectName || '').split(' — ')[0])
              .join(', ')
              .concat(incomplete.length > 3 ? ` et ${incomplete.length - 3} autre${incomplete.length > 4 ? 's' : ''}` : ''),
            to: 'projects',
          },
        ]
      : []),
    ...(undescribed > 0
      ? [
          {
            key: 'alt',
            title: plural(undescribed, 'capture sans description', 'captures sans description'),
            note: 'Pour qui ne voit pas l’image',
            to: 'projects',
          },
        ]
      : []),
    ...untranslated.map((section) => ({
      key: `en-${section.key}`,
      title: `${sectionConfigs[section.key].title} : anglais manquant`,
      note: sectionConfigs[section.key].kind === 'list' ? plural(section.count, 'entrée') : 'Les pages anglaises montrent le français',
      to: section.key,
    })),
    ...(empty.length > 0 ? [{ key: 'empty', title: 'Sections vides', note: empty.map((key) => sectionConfigs[key].title).join(', '), to: 'content' }] : []),
  ];

  return (
    <div className="admin-home">
      <div className="admin-home--head">
        <h2 className="admin-view--title">Accueil</h2>
        <div className="admin-home--add">
          <button type="button" className="admin-btn" onClick={onAdd}>
            <Icon name="plus" size={18} />
            Ajouter un projet
          </button>
          <button type="button" className="admin-btn admin-btn--quiet" onClick={onDraft}>
            <Icon name="sparkle" size={18} />
            Préparer à partir de liens
          </button>
        </div>
        <div className="admin-home--period">
          <div className="admin-pills" role="group" aria-label="Période">
            {PERIODS.map((item) => (
              <button key={item.key} type="button" aria-pressed={period === item.key} onClick={() => setPeriod(item.key)}>
                {item.label}
              </button>
            ))}
          </div>
          <p className="admin-range">
            <Icon name="clock" size={18} />
            {RANGE.formatRange(from, today)}
          </p>
        </div>
      </div>

      <ul className="admin-kpis" aria-label="En chiffres">
        <li className="admin-kpi admin-kpi--lead">
          <span className="admin-kpi--label">
            Visites
            <span className="admin-kpi--icon" aria-hidden="true">
              <Icon name="user" size={18} />
            </span>
          </span>
          <strong className="admin-kpi--value">{counts ? NUMBER.format(counts.visitCount) : '–'}</strong>
          <span className="admin-kpi--note">
            {counts ? `${NUMBER.format(visitsNow)} sur ${span.label}` : 'Compteur indisponible'}
            {change !== null ? <span className="admin-kpi--change">{`${change > 0 ? '+' : ''}${change} %`}</span> : null}
          </span>
        </li>
        <li className="admin-kpi">
          <span className="admin-kpi--label">
            CV téléchargés
            <span className="admin-kpi--icon" aria-hidden="true">
              <Icon name="download" size={18} />
            </span>
          </span>
          <strong className="admin-kpi--value">{counts ? NUMBER.format(counts.cvCount) : '–'}</strong>
          <span className="admin-kpi--note">{counts ? `${NUMBER.format(cvNow)} sur ${span.label}` : 'Compteur indisponible'}</span>
        </li>
        <li className="admin-kpi">
          <button type="button" onClick={() => open('messages')}>
            <span className="admin-kpi--label">
              Messages
              <span className="admin-kpi--icon" aria-hidden="true">
                <Icon name="mail" size={18} />
              </span>
            </span>
            <strong className="admin-kpi--value">{messages ? NUMBER.format(all.length) : '–'}</strong>
            <span className="admin-kpi--note">
              {unread > 0 ? <span className="admin-dot" aria-hidden="true" /> : null}
              {messages ? (unread > 0 ? plural(unread, 'non lu', 'non lus') : 'Tous lus') : 'Indisponibles'}
            </span>
          </button>
        </li>
        <li className="admin-kpi">
          <button type="button" onClick={() => open('projects')}>
            <span className="admin-kpi--label">
              Projets en ligne
              <span className="admin-kpi--icon" aria-hidden="true">
                <Icon name="briefcase" size={18} />
              </span>
            </span>
            <strong className="admin-kpi--value">{NUMBER.format(projects.length)}</strong>
            <span className="admin-kpi--note">{incomplete.length > 0 ? `${incomplete.length} à compléter` : 'Tous complets'}</span>
          </button>
        </li>
      </ul>

      <div className="admin-home--grid">
        {counts ? (
          <VisitsChart bins={binsFor(period, counts, today)} span={span.span} started={started} foot={origins} />
        ) : (
          <section className="admin-card admin-card--chart">
            <h3>Visites</h3>
            <p className="admin-editor--error">Le compteur de visites ne répond pas pour l’instant.</p>
          </section>
        )}

        <section className="admin-card admin-card--side" aria-labelledby="admin-week-title">
          <h3 id="admin-week-title" className="visually-hidden">
            Messages par jour
          </h3>
          <WeekStrip today={today} messages={all} picked={picked} onPick={setPicked} />
          <div className="admin-meter">
            <p className="admin-meter--title">
              <strong>Fiches projets</strong>
              <span>{share} % rempli</span>
            </p>
            <div className="admin-meter--track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={share} aria-label="Fiches projets remplies">
              <span style={{ '--v': share / 100 } as CSSProperties} />
            </div>
            <p className="admin-meter--note">
              {points - filled > 0 ? `${plural(points - filled, 'point')} à remplir sur ${points}` : 'Tout est rempli'}
              {incomplete.length > 0 ? (
                <button type="button" className="admin-link-btn" onClick={() => open('projects')}>
                  Compléter
                </button>
              ) : null}
            </p>
          </div>
        </section>
      </div>

      {counts ? (
        <section className="admin-card" aria-labelledby="admin-opened-title">
          <header className="admin-card--head">
            <div>
              <h3 id="admin-opened-title">Projets les plus ouverts</h3>
              <p className="admin-card--sub">Depuis le début du comptage, une ouverture par personne et par demi-journée</p>
            </div>
          </header>
          {mostOpened > 0 ? (
            <ol className="admin-opened">
              {opened.map((project) => (
                <li key={project.name} style={{ '--v': project.count / mostOpened } as CSSProperties}>
                  <span>{project.name}</span>
                  <strong>{NUMBER.format(project.count)}</strong>
                </li>
              ))}
            </ol>
          ) : (
            <p className="admin-card--empty">Aucune fiche ouverte pour l’instant : le comptage commence avec cette version.</p>
          )}
        </section>
      ) : null}

      <section className="admin-card" aria-labelledby="admin-latest-title">
        <header className="admin-card--head">
          <div>
            <h3 id="admin-latest-title">{picked ? `Messages du ${DAY_SHORT.format(new Date(`${picked}T12:00:00Z`))}` : 'Derniers messages'}</h3>
            {picked ? (
              <button type="button" className="admin-link-btn" onClick={() => setPicked(null)}>
                Voir tous les messages
              </button>
            ) : null}
          </div>
          <div className="admin-card--tools">
            <button type="button" className="admin-round" onClick={onRefresh} aria-label="Actualiser les messages">
              <Icon name="undo" size={18} />
            </button>
            <button type="button" className="admin-round" onClick={() => open('messages')} aria-label="Ouvrir les messages">
              <Icon name="arrowUpRight" size={18} />
            </button>
          </div>
        </header>
        {messagesError ? (
          <p className="admin-editor--error">{messagesError}</p>
        ) : shown.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table admin-table--messages">
              <thead>
                <tr>
                  <th scope="col">De</th>
                  <th scope="col">Objet</th>
                  <th scope="col">Reçu le</th>
                  <th scope="col">Statut</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((message) => (
                  <tr key={message.id}>
                    <td>
                      <button type="button" className="admin-table--who" onClick={() => open('messages')}>
                        <strong>{message.name}</strong>
                        <span>{message.email}</span>
                      </button>
                    </td>
                    <td>{topicName(message.topic, 'fr') || 'Sans objet précis'}</td>
                    <td>
                      <time dateTime={message.at}>{RECEIVED.format(new Date(message.at))}</time>
                    </td>
                    <td>
                      <span className="admin-status" data-unread={message.read ? undefined : ''}>
                        {message.read ? 'Lu' : 'Non lu'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="admin-card--empty">{picked ? 'Aucun message ce jour-là.' : messages ? 'Aucun message pour l’instant.' : 'Chargement des messages…'}</p>
        )}
      </section>

      <section className="admin-card" aria-labelledby="admin-todo">
        <header className="admin-card--head">
          <h3 id="admin-todo">À compléter</h3>
        </header>
        {todo.length > 0 ? (
          <ul className="admin-rows">
            {todo.map((item) => (
              <li key={item.key}>
                <button type="button" className="admin-rowbtn" onClick={() => open(item.to)}>
                  <span className="admin-rowbtn--text">
                    <strong>{item.title}</strong>
                    {item.note ? <span>{item.note}</span> : null}
                  </span>
                  <Icon name="caretRight" size={18} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-editor--success">Tout est rempli, en français et en anglais.</p>
        )}
      </section>
    </div>
  );
}
