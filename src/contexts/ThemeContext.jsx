import React, { createContext, useState } from 'react'

// Night (dark) or dawn (light). The visitor's choice is remembered.
export const ThemeContext = createContext()

function readMode() {
    try {
        return localStorage.getItem('portfolio-theme-mode') === 'light' ? 'light' : 'dark'
    } catch (err) {
        return 'dark'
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
