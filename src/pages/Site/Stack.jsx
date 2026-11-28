import React, { useMemo } from 'react';

import { useSite } from '../../components/Lagune/site/SiteContext';
import { RevealText } from '../../components/Lagune/site/motion';
import { pick, useIgnite } from '../../components/Lagune/content';
import { getLanguageLevelLabel } from '../../data/languageLevels';

const ORDER = ['backend', 'frontend', 'database', 'devops', 'design', 'other'];

// "Node.js" -> ["node", "js"]; "Django REST Framework" -> ["django", "rest", "framework"]
function tokens(text) {
    return String(text || '')
        .toLowerCase()
        .split(/[^a-z0-9+#]+/)
        .filter(Boolean);
}

// A project uses a skill when one of its technology tags starts with the
// skill's words ("React JS" counts for React, "GitHub Actions" not for Git).
function matches(tag, skill) {
    const t = tokens(tag);
    const k = tokens(skill);
    return k.length > 0 && k.every((word, i) => t[i] === word);
}

// A language is used wherever one of its frameworks is: a Django project is a
// Python project, a Laravel project a PHP one, a React project a JavaScript one.
const FAMILY = {
    python: ['django', 'flask', 'fastapi'],
    php: ['laravel', 'symfony'],
    javascript: ['react', 'next js', 'angular', 'node js', 'vue', 'express'],
    typescript: ['angular'],
};

function usesSkill(tags, skillName) {
    const own = tokens(skillName).join(' ');
    const names = [skillName, ...(FAMILY[own] || [])];
    return tags.some((tag) => names.some((name) => matches(tag, name)));
}

// The stack, inside the Career page: technologies by field, each with the
// number of projects that use it, then spoken languages.
export default function StackSection() {
    const { content, copy, lang } = useSite();
    const { skills, languages, projects } = content;
    const page = copy.pages.stack;

    const usage = useMemo(() => {
        const counts = {};
        skills.forEach((skill) => {
            counts[skill.name] = projects.all.filter((p) => usesSkill(Array.isArray(p.tags) ? p.tags : [], skill.name)).length;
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

            {groups.map((group) => (
                <div className="band band--flush stack-group" role="group" key={group.category} aria-labelledby={`stack-${group.category}`}>
                    <div className="stack-group__head" data-calm>
                        <RevealText as="h3" id={`stack-${group.category}`} className="stack-group__title" text={copy.skillGroups[group.category]} />
                        <span className="stack-group__count">{copy.techCount(group.items.length)}</span>
                    </div>
                    {/* A current of light runs through the group; each technology lights as it arrives. */}
                    <ol className="stack-current" data-ignite data-calm>
                        {group.items.map((skill, index) => {
                            const used = usage[skill.name] || 0;
                            return (
                                <li className="tech" key={skill.id || skill.name} style={{ '--i': index }}>
                                    <span className="tech__node" aria-hidden="true" />
                                    <span className="tech__name">{skill.name}</span>
                                    {pick(skill.description, lang) && <span className="tech__desc">{pick(skill.description, lang)}</span>}
                                    {used > 0 && <span className="tech__used">{copy.usedIn(used)}</span>}
                                </li>
                            );
                        })}
                    </ol>
                </div>
            ))}

            {spoken.length > 0 && (
                <div className="band band--flush stack-group" role="group" aria-labelledby="stack-languages">
                    <div className="stack-group__head" data-calm>
                        <RevealText as="h3" id="stack-languages" className="stack-group__title" text={copy.skillGroups.languages} />
                    </div>
                    <ol className="stack-current" data-ignite data-calm>
                        {spoken.map((item, index) => (
                            <li className="tech" key={item.name} style={{ '--i': index }}>
                                <span className="tech__node" aria-hidden="true" />
                                <span className="tech__name">{item.name}</span>
                                {item.level && <span className="tech__desc">{item.level}</span>}
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </section>
    );
}
