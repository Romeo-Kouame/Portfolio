import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

import { useSite } from '../../components/Site/SiteContext';
import { usesSkill } from '../../components/Site/tech';
import { pick } from '../../components/Site/content';
import { getLanguageLevelLabel } from '../../data/languageLevels';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design'];
// Design tools and the rest share one column: a lone tool never gets a column of its own.
const BUCKET = { other: 'design' };

// The number of projects as a row of bars: the count is read, not decorated.
function Count({ n, text, label, to }) {
    return (
        <Link className="count" to={to} aria-label={label}>
            <span className="count__bars" aria-hidden="true">
                {Array.from({ length: Math.min(n, 8) }, (_, i) => (
                    <span key={i} />
                ))}
            </span>
            <span className="count__n">{text}</span>
            <FiArrowRight className="count__arrow" aria-hidden="true" />
        </Link>
    );
}

// The stack, inside the Career page: one column per field, each technology
// with the projects that use it (a link to them), then spoken languages.
export default function StackSection() {
    const { content, copy, lang } = useSite();
    const { skills, languages, projects } = content;
    const page = copy.pages.stack;

    const usage = useMemo(() => {
        const counts = {};
        skills.forEach((skill) => {
            counts[skill.name] = projects.all.filter((p) => usesSkill(p.tags, skill.name)).length;
        });
        return counts;
    }, [skills, projects.all]);

    const groups = ORDER.map((category) => ({
        category,
        items: skills.filter((s) => (BUCKET[s.category || 'other'] || s.category) === category),
    })).filter((g) => g.items.length > 0);

    const spoken = languages
        .map((item) => ({ name: pick(item.name, lang), level: item.level ? getLanguageLevelLabel(item.level, lang) : '' }))
        .filter((item) => item.name);

    return (
        <section className="block stack" id="competences" aria-labelledby="competences-title">
            <div className="stack__head">
                <h2 className="section-title section-title--big" id="competences-title">
                    {page.title}
                </h2>
                <p className="page-intro">{page.intro}</p>
            </div>
            <div className="stack__grid">
                {groups.map((group) => (
                    <div className="stack__col" key={group.category} role="group" aria-labelledby={`stack-${group.category}`}>
                        <h3 className="stack__title" id={`stack-${group.category}`}>
                            {copy.skillGroups[group.category]}
                            <span className="stack__count">{group.items.length}</span>
                        </h3>
                        <ul>
                            {group.items.map((skill) => {
                                const used = usage[skill.name] || 0;
                                return (
                                    <li className="tech" key={skill.id || skill.name}>
                                        <span className="tech__name">{skill.name}</span>
                                        {pick(skill.description, lang) && <span className="tech__desc">{pick(skill.description, lang)}</span>}
                                        {used > 0 && <Count n={used} text={copy.usedIn(used)} label={copy.usedInLink(used, skill.name)} to={`/projets?tech=${encodeURIComponent(skill.name)}`} />}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
                {spoken.length > 0 && (
                    <div className="stack__col" role="group" aria-labelledby="stack-languages">
                        <h3 className="stack__title" id="stack-languages">
                            {copy.skillGroups.languages}
                        </h3>
                        <ul>
                            {spoken.map((item) => (
                                <li className="tech" key={item.name}>
                                    <span className="tech__name">{item.name}</span>
                                    {item.level && <span className="tech__desc">{item.level}</span>}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
}
