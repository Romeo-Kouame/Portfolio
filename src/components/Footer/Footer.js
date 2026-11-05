import React, { useContext } from 'react'
import './Footer.css'
import { ThemeContext } from '../../contexts/ThemeContext'
import { LanguageContext } from '../../contexts/LanguageContext'
import { headerData as headerDataFallback } from '../../data/headerData'
import { useSectionData } from '../../hooks/useSectionData'

function Footer() {

    const { theme } = useContext(ThemeContext)
    const { t } = useContext(LanguageContext)
    const headerData = useSectionData('header', headerDataFallback)

    const year = new Date().getFullYear()

    return (
        <div
            className="footer"
            style={{
                backgroundColor: theme.secondary,
                borderColor: theme.primary30,
            }}
        >
            <div className="footer--content">
                <p style={{ color: theme.tertiary }}>
                    {t.footer.madeWith}
                    <span style={{ color: theme.primary, margin: '0 0.4rem' }}>♥</span>
                    {t.footer.by} {headerData.name}
                </p>
                <span className="footer--mono" style={{ color: theme.tertiary }}>
                    © {year} — Tous droits réservés
                </span>
            </div>
        </div>
    )
}

export default Footer
