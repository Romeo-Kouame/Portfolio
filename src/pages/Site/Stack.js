import React from 'react';
import { Helmet } from 'react-helmet';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText } from '../../components/Lagune/site/motion';
import { pick } from '../../components/Lagune/content';
import { getLanguageLevelLabel } from '../../data/languageLevels';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

export default function Stack() {
    const { content, copy, lang } = useSite();
    const { skills, languages } = content;
    const page = copy.pages.stack;

    const groups = ORDER.map((category) => ({
        category,
        items: skills.filter((s) => (s.category || 'other') === category),
    })).filter((g) => g.items.length > 0);

    const spoken = languages
        .map((item) => ({ name: pick(item.name, lang), level: item.level ? getLanguageLevelLabel(item.level, lang) : '' }))
        .filter((item) => item.name);

    return (
        <>
            <Helmet>
                <title>{`${page.title} — ${content.header.name}`}</title>
            </Helmet>
            <section className="page-head">
                <RevealText as="h1" className="page-head__title" text={page.title} data-calm />
                <p className="page-head__intro" data-calm>
                    {page.intro}
                </p>
            </section>

            {groups.map((group) => (
                <section className="band band--flush stack-group" key={group.category} aria-labelledby={`stack-${group.category}`}>
                    <div className="stack-group__head" data-calm>
                        <RevealText as="h2" id={`stack-${group.category}`} className="stack-group__title" text={copy.skillGroups[group.category]} />
                        <span className="stack-group__count">{copy.techCount(group.items.length)}</span>
                    </div>
                    <ul className="stack-grid" data-calm>
                        {group.items.map((skill) => (
                            <li className="tech" key={skill.id || skill.name} data-magnetic="0.12">
                                <span className="tech__name">{skill.name}</span>
                                {pick(skill.description, lang) && <span className="tech__desc">{pick(skill.description, lang)}</span>}
                            </li>
                        ))}
                    </ul>
                </section>
            ))}

            {spoken.length > 0 && (
                <section className="band band--flush stack-group" aria-labelledby="stack-languages">
                    <div className="stack-group__head" data-calm>
                        <RevealText as="h2" id="stack-languages" className="stack-group__title" text={copy.skillGroups.languages} />
                    </div>
                    <ul className="stack-grid" data-calm>
                        {spoken.map((item) => (
                            <li className="tech" key={item.name}>
                                <span className="tech__name">{item.name}</span>
                                {item.level && <span className="tech__desc">{item.level}</span>}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
