import React, { createContext, useState } from 'react'

// Night (dark) or dawn (light). The visitor's choice is remembered.
export const ThemeContext = createContext()

// A saved choice wins; on a first visit, a device set to light opens on dawn.
function readMode() {
    try {
        const saved = localStorage.getItem('portfolio-theme-mode')
        if (saved === 'light' || saved === 'dark') return saved
    } catch (err) {
        // storage blocked: fall through to the system preference
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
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
