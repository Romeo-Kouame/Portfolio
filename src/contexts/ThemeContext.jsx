import React, { createContext, useState } from 'react'

// Night (dark) or dawn (light). The visitor's choice is remembered.
export const ThemeContext = createContext()

// Paper is the identity: every first visit opens on it; ink is the
// visitor's own choice, then remembered.
function readMode() {
    try {
        return localStorage.getItem('portfolio-theme-mode') === 'dark' ? 'dark' : 'light'
    } catch (err) {
        return 'light'
    }
}

function ThemeContextProvider(props) {
    const [themeMode, setThemeMode] = useState(readMode)

    const toggleThemeMode = () => {
        setThemeMode((prev) => {
            const next = prev === 'light' ? 'dark' : 'light'
            try {
                localStorage.setItem('portfolio-theme-mode', next)
            } catch (err) {
                // private mode: the choice lasts for this visit only
            }
            return next
        })
    }

    return <ThemeContext.Provider value={{ themeMode, toggleThemeMode }}>{props.children}</ThemeContext.Provider>
}

export default ThemeContextProvider
