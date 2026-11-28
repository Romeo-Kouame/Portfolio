import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText } from '../../components/Lagune/site/motion';
import { usesSkill } from '../../components/Lagune/site/tech';
import { pick, useIgnite } from '../../components/Lagune/content';
import { getLanguageLevelLabel } from '../../data/languageLevels';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

function Group({ id, title, count, children }) {
    return (
        <div className="stack-group" role="group" aria-labelledby={id}>
            <div className="stack-group__head" data-calm>
                <RevealText as="h3" id={id} className="stack-group__title" text={title} />
                {count && <span className="stack-group__count">{count}</span>}
            </div>
            {/* A current of light runs through the group; each technology lights as it arrives. */}
            <ol className="stack-current" data-ignite data-calm>
                {children}
            </ol>
        </div>
    );
}

// The stack, inside the Career page: technologies by field, each with the
// projects that use it (a link to them), then spoken languages.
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
        items: skills.filter((s) => (s.category || 'other') === category),
    })).filter((g) => g.items.length > 0);

    const spoken = languages
        .map((item) => ({ name: pick(item.name, lang), level: item.level ? getLanguageLevelLabel(item.level, lang) : '' }))
        .filter((item) => item.name);

    useIgnite([groups.length, lang]);

    return (
        <section className="stack" id="competences" aria-labelledby="competences-title">
            <div className="stack__head" data-calm>
                <RevealText as="h2" id="competences-title" className="band__title" text={page.title} />
                <p className="stack__intro">{page.intro}</p>
            </div>

            <div className="stack__groups">
                {groups.map((group) => (
                    <Group key={group.category} id={`stack-${group.category}`} title={copy.skillGroups[group.category]} count={copy.techCount(group.items.length)}>
                        {group.items.map((skill, index) => {
                            const used = usage[skill.name] || 0;
                            return (
                                <li className="tech" key={skill.id || skill.name} style={{ '--i': index }}>
                                    <span className="tech__node" aria-hidden="true" />
                                    <span className="tech__name">{skill.name}</span>
                                    {pick(skill.description, lang) && <span className="tech__desc">{pick(skill.description, lang)}</span>}
                                    {used > 0 && (
                                        <Link className="tech__used" to={`/projets?tech=${encodeURIComponent(skill.name)}`} aria-label={copy.usedInLink(used, skill.name)}>
                                            {copy.usedIn(used)}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </Group>
                ))}

                {spoken.length > 0 && (
                    <Group id="stack-languages" title={copy.skillGroups.languages}>
                        {spoken.map((item, index) => (
                            <li className="tech" key={item.name} style={{ '--i': index }}>
                                <span className="tech__node" aria-hidden="true" />
                                <span className="tech__name">{item.name}</span>
                                {item.level && <span className="tech__desc">{item.level}</span>}
                            </li>
                        ))}
                    </Group>
                )}
            </div>
        </section>
    );
}
