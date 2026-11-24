import React, { useContext, useEffect, useMemo, useState } from 'react'
import { Redirect, Route, Switch, useLocation } from 'react-router-dom'

import '../../components/Lagune/Lagune.css'
import '../../components/Lagune/site/site.css'
import { ThemeContext } from '../../contexts/ThemeContext'
import { LanguageContext } from '../../contexts/LanguageContext'
import PlanktonField from '../../components/Lagune/PlanktonField'
import { laguneCopy } from '../../components/Lagune/laguneCopy'
import { useLastUpdate } from '../../components/Lagune/content'
import { useSiteContent } from '../../components/Lagune/site/useSiteContent'
import { SiteContext } from '../../components/Lagune/site/SiteContext'
import { TopBar, SiteFooter } from '../../components/Lagune/site/parts'
import { Cursor, prefersReducedMotion, useMagnetic, useParallax, useSmoothWheel } from '../../components/Lagune/site/motion'
import Home from '../Site/Home'
import Projects from '../Site/Projects'
import ProjectDetail from '../Site/ProjectDetail'
import Stack from '../Site/Stack'
import Career from '../Site/Career'
import Contact from '../Site/Contact'
import Socials from '../Site/Socials'

const OUT_MS = 560
const IN_MS = 720

// Page changes play a tide: the water rises over the page (and a wake
// crosses it), the new page is swapped in behind it, then the tide recedes.
function usePageTide() {
    const location = useLocation()
    const [shown, setShown] = useState(location)
    const [phase, setPhase] = useState('idle')

    useEffect(() => {
        if (location.pathname === shown.pathname) {
            setShown(location)
            return undefined
        }
        if (prefersReducedMotion()) {
            setShown(location)
            window.scrollTo(0, 0)
            return undefined
        }
        setPhase('out')
        window.dispatchEvent(new Event('lagune:surge'))
        const swap = setTimeout(() => {
            setShown(location)
            window.scrollTo(0, 0)
            window.dispatchEvent(new Event('lagune:scroll-reset'))
            setPhase('in')
        }, OUT_MS)
        const settle = setTimeout(() => setPhase('idle'), OUT_MS + IN_MS)
        return () => {
            clearTimeout(swap)
            clearTimeout(settle)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location])

    return { shown, phase }
}

function Main() {
    const { themeMode } = useContext(ThemeContext)
    const { language } = useContext(LanguageContext)
    const lang = language === 'en' ? 'en' : 'fr'
    const copy = laguneCopy[lang]
    const content = useSiteContent()
    const updated = useLastUpdate(lang)
    const { shown, phase } = usePageTide()
    const site = useMemo(() => ({ content, copy, lang }), [content, copy, lang])

    useSmoothWheel()
    useMagnetic()
    useParallax([shown.pathname, lang, content.projects.all.length])

    useEffect(() => {
        document.documentElement.lang = lang
    }, [lang])

    // Shared links such as /parcours#… : scroll once the page exists.
    useEffect(() => {
        const id = decodeURIComponent((shown.hash || '').slice(1))
        if (!id) return
        const target = document.getElementById(id)
        if (target) target.scrollIntoView()
    }, [shown])

    const theme = themeMode === 'light' ? 'dawn' : 'night'

    return (
        <SiteContext.Provider value={site}>
            <div className="lagune" data-theme={theme}>
                <a className="lagune-skip" href="#contenu">
                    {copy.skip}
                </a>
                <PlanktonField theme={theme} />
                <Cursor />
                <TopBar copy={copy} name={content.header.name || ''} resumeUrl={content.header.resumeUrl} />

                <main id="contenu" key={shown.pathname} className={`page page--${phase}`}>
                    <Switch location={shown}>
                        <Route path="/" exact component={Home} />
                        <Route path="/projets" exact component={Projects} />
                        <Route path="/projets/:slug" component={ProjectDetail} />
                        <Route path="/stack" component={Stack} />
                        <Route path="/parcours" component={Career} />
                        <Route path="/contact" component={Contact} />
                        <Route path="/reseaux" component={Socials} />
                        <Redirect to="/" />
                    </Switch>
                </main>

                <SiteFooter copy={copy} name={content.header.name} updated={updated} />
                <div className={`tide tide--${phase}`} aria-hidden="true" />
            </div>
        </SiteContext.Provider>
    )
}

export default Main
