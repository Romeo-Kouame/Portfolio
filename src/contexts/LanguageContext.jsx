import React, { createContext, useState } from 'react'

// French by default; English on request. The visitor's choice is remembered.
export const LanguageContext = createContext()

function readLanguage() {
    try {
        return localStorage.getItem('portfolio-lang') === 'en' ? 'en' : 'fr'
    } catch (err) {
        return 'fr'
    }
}

function LanguageContextProvider(props) {
    const [language, setLanguage] = useState(readLanguage)

    const toggleLanguage = () => {
        setLanguage((prev) => {
            const next = prev === 'fr' ? 'en' : 'fr'
            try {
                localStorage.setItem('portfolio-lang', next)
            } catch (err) {
                // private mode: the choice lasts for this visit only
            }
            return next
        })
    }

    return <LanguageContext.Provider value={{ language, toggleLanguage }}>{props.children}</LanguageContext.Provider>
}

export default LanguageContextProvider
