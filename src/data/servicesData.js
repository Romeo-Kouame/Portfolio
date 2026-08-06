/* eslint-disable */
import { BsCodeSlash } from "react-icons/bs";
import { FaServer, FaDatabase, FaMobileAlt, FaCut } from "react-icons/fa";
import { AiOutlineApi } from "react-icons/ai";
import { MdDescription } from "react-icons/md";

export const servicesData = [
    {
        id: 1,
        title: {
            fr: 'Développement Web',
            en: 'Web Development',
        },
        icon: <BsCodeSlash />
    },
    {
        id: 2,
        title: {
            fr: 'Développement Backend',
            en: 'Backend Development',
        },
        icon: <FaServer />
    },
    {
        id: 3,
        title: {
            fr: 'API REST',
            en: 'REST APIs',
        },
        icon: <AiOutlineApi />
    },
    {
        id: 4,
        title: {
            fr: 'Conception de bases de données',
            en: 'Database Design',
        },
        icon: <FaDatabase />
    },
    {
        id: 5,
        title: {
            fr: 'Applications mobiles',
            en: 'Mobile Apps',
        },
        icon: <FaMobileAlt />
    },
    {
        id: 6,
        title: {
            fr: 'Mise en forme de mémoire (BTS, Licence, Master, Doctorat...)',
            en: 'Thesis & Dissertation Formatting (BTS, Bachelor, Master, PhD...)',
        },
        icon: <MdDescription />
    },
    {
        id: 7,
        title: {
            fr: 'Coiffure',
            en: 'Hairdressing',
        },
        icon: <FaCut />
    },
]
