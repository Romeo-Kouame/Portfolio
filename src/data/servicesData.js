import { BsCodeSlash } from "react-icons/bs";
import { FaServer, FaDatabase, FaMobileAlt, FaCut } from "react-icons/fa";
import { AiOutlineApi } from "react-icons/ai";
import { MdDescription } from "react-icons/md";

// Local fallback icons (JSX) — used only until the "services" section is
// fetched from the API, where each entry has an uploaded iconUrl instead
// (JSX can't be stored in the database).
export const serviceIcons = {
    1: <BsCodeSlash />,
    2: <FaServer />,
    3: <AiOutlineApi />,
    4: <FaDatabase />,
    5: <FaMobileAlt />,
    6: <MdDescription />,
    7: <FaCut />,
}

export const servicesData = [
    { id: 1, title: { fr: 'Développement Web', en: 'Web Development' }, iconUrl: '' },
    { id: 2, title: { fr: 'Développement Backend', en: 'Backend Development' }, iconUrl: '' },
    { id: 3, title: { fr: 'API REST', en: 'REST APIs' }, iconUrl: '' },
    { id: 4, title: { fr: 'Conception de bases de données', en: 'Database Design' }, iconUrl: '' },
    { id: 5, title: { fr: 'Applications mobiles', en: 'Mobile Apps' }, iconUrl: '' },
    {
        id: 6,
        title: {
            fr: 'Mise en forme de mémoire (BTS, Licence, Master, Doctorat...)',
            en: 'Thesis & Dissertation Formatting (BTS, Bachelor, Master, PhD...)',
        },
        iconUrl: '',
    },
    { id: 7, title: { fr: 'Coiffure', en: 'Hairdressing' }, iconUrl: '' },
]
