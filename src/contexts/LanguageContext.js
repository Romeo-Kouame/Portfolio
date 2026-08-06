import React, { createContext, useState } from 'react'

import { translations } from '../data/translations'

export const LanguageContext = createContext()

function LanguageContextProvider(props) {
    const [language, setLanguage] = useState(
        localStorage.getItem('portfolio-lang') === 'en' ? 'en' : 'fr'
    )

    const toggleLanguage = () => {
        setLanguage((prev) => {
            const next = prev === 'fr' ? 'en' : 'fr'
            localStorage.setItem('portfolio-lang', next)
            return next
        })
    }

    const t = translations[language]

    const value = { language, toggleLanguage, t }
    return (
        <LanguageContext.Provider value={value}>
            {props.children}
        </LanguageContext.Provider>
    )
}

export default LanguageContextProvider
