export const skillCategories = ['Frontend', 'Backend', 'Data & IA', 'Mobile', 'Database', 'DevOps/Cloud', 'Data Engineering', 'Autre']

export const skillsData = [
    { id: 1, name: 'Laravel', iconUrl: '', category: 'Backend' },
    { id: 2, name: 'PHP', iconUrl: '', category: 'Backend' },
    { id: 3, name: 'Django', iconUrl: '', category: 'Backend' },
    { id: 4, name: 'Python', iconUrl: '', category: 'Data & IA' },
    { id: 5, name: 'React', iconUrl: '', category: 'Frontend' },
    { id: 6, name: 'Angular', iconUrl: '', category: 'Frontend' },
    { id: 7, name: 'Javascript', iconUrl: '', category: 'Frontend' },
    { id: 8, name: 'MySQL', iconUrl: '', category: 'Database' },
    { id: 9, name: 'PostgreSQL', iconUrl: '', category: 'Database' },
    { id: 10, name: 'Git', iconUrl: '', category: 'DevOps/Cloud' },
]

// Skills sourced from Roméo Kouamé's CV / profile brief.
// Node.js and REST API are omitted: no matching icon in skillsImage.js.
// Flutter removed at his request (not yet a confident skill).
// When iconUrl is empty, Skills.js falls back to the bundled svg lookup
// (skillsImage.js) or the react-icons Laravel logo; admin-added skills
// with no bundled icon should set iconUrl via the upload form.
// Categories with no skills (Mobile, Data Engineering) simply don't render
// until skills are added to them via the admin.
