import type { Content } from '@/lib/content';
import { getCopy } from '@/lib/copy';
import { formatPeriod } from '@/lib/format';
import { pick } from '@/lib/i18n';
import { partnerSchool, placeMark } from '@/lib/logos';
import type { Lang } from '@/lib/types';
import type { TimelineGroup } from './Timeline';

const yearOf = (value?: string) => /\d{4}/.exec(value || '')?.[0] || '';

/** Experience and education as timeline groups; `brief` leaves out the optional details. */
export function careerGroups(lang: Lang, content: Content, brief = false): TimelineGroup[] {
  const copy = getCopy(lang).career;
  const groups: TimelineGroup[] = [
    {
      id: 'experiences',
      title: copy.experiences,
      entries: content.experiences.map((item) => ({
        id: `x${item.id}`,
        year: yearOf(item.startYear),
        period: formatPeriod(item.startYear, item.endYear, lang, copy.present),
        title: pick(item.jobtitle, lang),
        place: item.company,
        mark: placeMark(item.company, item.logoUrl),
        details: brief ? [] : [item.context, item.role, item.responsibilities, item.results].map((value) => pick(value, lang)).filter(Boolean),
        tech: brief ? [] : item.technologies || [],
      })),
    },
    {
      id: 'education',
      title: copy.education,
      entries: (brief ? content.education.slice(0, 2) : content.education).map((item) => {
        const thesis = pick(item.thesis, lang);
        return {
          id: `e${item.id}`,
          year: yearOf(item.startYear) || yearOf(item.endYear),
          period: formatPeriod(item.startYear, item.endYear, lang, copy.present),
          title: [pick(item.diploma, lang) || pick(item.course, lang), pick(item.field, lang)].filter(Boolean).join(', '),
          place: pick(item.institution, lang),
          mark: placeMark(
            pick(item.institution, lang),
            item.logoUrl,
            partnerSchool(pick(item.diploma, lang), pick(item.field, lang), pick(item.institution, lang)),
          ),
          details: thesis ? [`${copy.thesis} : ${thesis}`] : [],
        };
      }),
    },
  ];
  return groups.filter((group) => group.entries.length > 0);
}
