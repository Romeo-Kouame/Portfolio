import resume from '../assets/pdf/resume.pdf'
import profilImage from '../assets/images/profil.jpeg'

export const headerData = {
    name: 'Roméo Kouamé',
    title: {
        fr: 'Développeur Full Stack — Big Data & IA',
        en: 'Full-Stack Developer — Big Data & AI',
    },
    description: {
        fr: "Développeur Full Stack en fin de Master Big Data & IA, spécialisé dans la conception d'applications web scalables (Laravel, Django, React, Angular). Je transforme les besoins métier en solutions techniques performantes, avec rigueur technique et une forte capacité de collaboration.",
        en: "Full-Stack Developer finishing a Master's in Big Data & AI, specialized in designing scalable web applications (Laravel, Django, React, Angular). I turn business needs into high-performing technical solutions, combining technical rigor with strong collaboration skills.",
    },
    photoUrl: profilImage,
    resumeUrl: resume,
    availabilityStatus: 'available',
    availabilityLabel: {
        fr: 'Disponible pour un stage / CDI',
        en: 'Available for internship / full-time roles',
    },
}
