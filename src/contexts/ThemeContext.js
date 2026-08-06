import React, { createContext, useState } from 'react'

import { orangeThemeDark, orangeThemeLight } from '../theme/theme'

export const ThemeContext = createContext()

function ThemeContextProvider(props) {
    const [themeMode, setThemeMode] = useState(
        localStorage.getItem('portfolio-theme-mode') === 'light' ? 'light' : 'dark'
    )
    const [drawerOpen, setDrawerOpen] = useState(false)

    const theme = themeMode === 'light' ? orangeThemeLight : orangeThemeDark

    const setHandleDrawer = () => {
        setDrawerOpen(!drawerOpen)
    }

    const toggleThemeMode = () => {
        setThemeMode((prev) => {
            const next = prev === 'light' ? 'dark' : 'light'
            localStorage.setItem('portfolio-theme-mode', next)
            return next
        })
    }

    const value = { theme, themeMode, toggleThemeMode, drawerOpen, setHandleDrawer }
    return (
        <ThemeContext.Provider value={value}>
            {props.children}
        </ThemeContext.Provider>
    )
}


export default ThemeContextProvider
