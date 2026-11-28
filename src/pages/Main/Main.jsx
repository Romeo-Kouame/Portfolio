import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Route, Switch, useLocation } from 'react-router-dom'
import { FiDownload, FiEdit3 } from 'react-icons/fi'

import '../../components/Lagune/Lagune.css'
import '../../components/Lagune/site/site.css'
import '../../components/Lagune/site/finish.css'
import { ThemeContext } from '../../contexts/ThemeContext'
import { LanguageContext } from '../../contexts/LanguageContext'
import PlanktonField from '../../components/Lagune/PlanktonField'
import { laguneCopy } from '../../components/Lagune/laguneCopy'
import { useLastUpdate } from '../../components/Lagune/content'
import { formatPeriodLabel } from '../../utils/formatPeriod'
import { shortName, useSiteContent } from '../../components/Lagune/site/useSiteContent'
import { SiteContext } from '../../components/Lagune/site/SiteContext'
import { TopBar, SiteFooter } from '../../components/Lagune/site/parts'
import { prefersReducedMotion, useMagnetic, useParallax, usePointerGlow } from '../../components/Lagune/site/motion'
import { supportsViewTransitions, withTransition } from '../../components/Lagune/site/transition'
import { track } from '../../components/Lagune/site/track'
import Home from '../Site/Home'
import Projects from '../Site/Projects'
import ProjectDetail from '../Site/ProjectDetail'
import Career from '../Site/Career'
import Contact from '../Site/Contact'
import NotFound from '../Site/NotFound'

// Short on purpose: the tide marks the change of page, it never holds it up.
const OUT_MS = 180
const IN_MS = 260

// After a page change, screen readers hear the new title and keyboard users
// start from it. The first render (arrival) keeps the browser's own focus.
function focusTitle() {
    requestAnimationFrame(() => {
        const title = document.querySelector('main h1')
        if (!title) return
        title.setAttribute('tabindex', '-1')
        title.focus({ preventScroll: true })
    })
}

// Page changes: with View Transitions the new page rises like the tide and a
// project title glides from its card to its case study; without them, the
// tide covers the page, the page is swapped behind it, then the tide recedes.
function usePageTide() {
    const location = useLocation()
    const [shown, setShown] = useState(location)
    const [phase, setPhase] = useState('idle')

    useEffect(() => {
        if (location.pathname === shown.pathname) {
            setShown(location)
            return undefined
        }
        const swap = () => {
            setShown(location)
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        }
        if (prefersReducedMotion()) {
            swap()
            focusTitle()
            return undefined
        }
        window.dispatchEvent(new Event('lagune:surge'))
        if (supportsViewTransitions()) {
            const transition = withTransition('page', swap)
            transition.updateCallbackDone.then(focusTitle, focusTitle)
            return undefined
        }
        setPhase('out')
        const swapTimer = setTimeout(() => {
            swap()
            setPhase('in')
            focusTitle()
        }, OUT_MS)
        const settle = setTimeout(() => setPhase('idle'), OUT_MS + IN_MS)
        return () => {
            clearTimeout(swapTimer)
            clearTimeout(settle)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location])

    return { shown, phase }
}

// Phones: once the hero is passed, the two actions stay under the thumb.
function MobileActions({ copy, resumeUrl, hidden }) {
    const [past, setPast] = useState(false)
    useEffect(() => {
        const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.7)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])
    if (hidden) return null
    return (
        <nav className={`mobile-actions${past ? ' is-shown' : ''}`} aria-label={copy.quickActions} aria-hidden={!past} inert={past ? undefined : ''}>
            {resumeUrl && (
                <a className="glow-cta" href={resumeUrl} target="_blank" rel="noreferrer" download={copy.cvFile} onClick={() => track('cv_download', { from: 'mobile-bar' })}>
                    <FiDownload aria-hidden="true" />
                    {copy.cvShort}
                </a>
            )}
            <Link className="mobile-actions__write" to="/contact">
                <FiEdit3 aria-hidden="true" />
                {copy.writeMe}
            </Link>
        </nav>
    )
}

// The project with the most recent date typed in the admin, if any.
function latestProject(projects, lang) {
    const dated = projects.filter((p) => /^\d{4}-\d{2}/.test(String(p.date || '')))
    if (dated.length === 0) return null
    const last = dated.reduce((a, b) => (String(b.date) > String(a.date) ? b : a))
    return { slug: last.slug, name: shortName(last), label: formatPeriodLabel(last.date, lang) }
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
    const lastProject = useMemo(() => latestProject(content.projects.all, lang), [content.projects.all, lang])
    const firstPaint = useRef(true)

    useMagnetic()
    usePointerGlow()
    useParallax([shown.pathname, lang, content.projects.all.length])

    useEffect(() => {
        document.documentElement.lang = lang
    }, [lang])

    // The browser's own bar follows the water: abyss at night, paper at dawn.
    const theme = themeMode === 'light' ? 'dawn' : 'night'
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]:not([media])') || document.querySelector('meta[name="theme-color"]')
        if (meta) meta.setAttribute('content', theme === 'dawn' ? '#F4F0E8' : '#03060B')
    }, [theme])

    // Shared links such as /parcours#… : scroll once the page exists.
    useEffect(() => {
        const id = decodeURIComponent((shown.hash || '').slice(1))
        if (!id) return
        const target = document.getElementById(id)
        if (target) target.scrollIntoView({ behavior: firstPaint.current ? 'auto' : 'smooth' })
        firstPaint.current = false
    }, [shown])

    return (
        <SiteContext.Provider value={site}>
            <div className="lagune" data-theme={theme}>
                <a className="lagune-skip" href="#contenu">
                    {copy.skip}
                </a>
                <PlanktonField theme={theme} />
                <TopBar copy={copy} name={content.header.name || ''} resumeUrl={content.header.resumeUrl} />

                <main id="contenu" key={shown.pathname} className={`page page--${phase}`}>
                    <Switch location={shown}>
                        <Route path="/" exact component={Home} />
                        <Route path="/projets" exact component={Projects} />
                        <Route path="/projets/:slug" component={ProjectDetail} />
                        <Route path="/parcours" component={Career} />
                        <Route path="/contact" component={Contact} />
                        <Route component={NotFound} />
                    </Switch>
                </main>

                <SiteFooter copy={copy} lang={lang} header={content.header} contact={content.contact} updated={updated} lastProject={lastProject} />
                <MobileActions copy={copy} resumeUrl={content.header.resumeUrl} hidden={shown.pathname === '/contact'} />
                <div className={`tide tide--${phase}`} aria-hidden="true" />
            </div>
        </SiteContext.Provider>
    )
}

export default Main
