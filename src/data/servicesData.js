import { BsCodeSlash } from "react-icons/bs";
import { FaServer, FaDatabase } from "react-icons/fa";
import { AiOutlineApi } from "react-icons/ai";

// Local fallback icons (JSX) — used only until the "services" section is
// fetched from the API, where each entry has an uploaded iconUrl instead
// (JSX can't be stored in the database).
export const serviceIcons = {
    1: <BsCodeSlash />,
    2: <FaServer />,
    3: <AiOutlineApi />,
    4: <FaDatabase />,
}

export const servicesData = [
    { id: 1, title: { fr: 'Développement Web', en: 'Web Development' }, description: { fr: 'Conception et réalisation de sites et applications web adaptés aux besoins du projet.', en: 'Design and development of websites and web applications tailored to project needs.' }, iconUrl: '' },
    { id: 2, title: { fr: 'Développement Backend', en: 'Backend Development' }, description: { fr: 'Développement de la logique métier, des traitements et des fonctionnalités côté serveur.', en: 'Development of business logic, processing and server-side features.' }, iconUrl: '' },
    { id: 3, title: { fr: 'API REST', en: 'REST APIs' }, description: { fr: 'Création d’API REST pour connecter les applications et exposer leurs fonctionnalités.', en: 'Creation of REST APIs to connect applications and expose their features.' }, iconUrl: '' },
    { id: 4, title: { fr: 'Conception de bases de données', en: 'Database Design' }, description: { fr: 'Modélisation et structuration de bases de données fiables et adaptées aux usages.', en: 'Modeling and structuring reliable databases suited to their use cases.' }, iconUrl: '' },
]
