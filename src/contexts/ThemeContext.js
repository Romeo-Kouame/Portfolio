import React, { createContext, useState } from 'react'

import { themePalettes } from '../theme/theme'
import { useSectionData } from '../hooks/useSectionData'

export const ThemeContext = createContext()

const defaultThemeConfig = { paletteName: 'midnight' }

function ThemeContextProvider(props) {
    const [themeMode, setThemeMode] = useState(
        localStorage.getItem('portfolio-theme-mode') === 'light' ? 'light' : 'dark'
    )
    const [drawerOpen, setDrawerOpen] = useState(false)
    const themeConfig = useSectionData('theme', defaultThemeConfig)

    const palette = themePalettes[themeConfig?.paletteName] || themePalettes.midnight
    const theme = themeMode === 'light' ? palette.light : palette.dark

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
