// Section keys the content API accepts. "list" sections store an array of
// entries (each with an id); "object" sections store a single object.
const SECTIONS = {
    header: 'object',
    about: 'object',
    contactInfo: 'object',
    skills: 'list',
    experiences: 'list',
    education: 'list',
    projects: 'list',
    services: 'list',
    achievements: 'list',
    siteCopy: 'object',
    languages: 'list',
    certifications: 'list',
    theme: 'object',
    testimonials: 'list',
};

function isValidSection(key) {
    return Object.prototype.hasOwnProperty.call(SECTIONS, key);
}

function isListSection(key) {
    return SECTIONS[key] === 'list';
}

module.exports = { SECTIONS, isValidSection, isListSection };
