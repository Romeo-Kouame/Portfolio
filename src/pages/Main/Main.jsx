import React, { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Route, Switch, useLocation } from 'react-router-dom'

import '../../styles/swiss.css'
import { ThemeContext } from '../../contexts/ThemeContext'
import { LanguageContext } from '../../contexts/LanguageContext'
import { siteCopy } from '../../components/Site/copy'
import { useLastUpdate } from '../../components/Site/content'
import { formatPeriodLabel } from '../../utils/formatPeriod'
import { shortName, useSiteContent } from '../../components/Site/useSiteContent'
import { SiteContext } from '../../components/Site/SiteContext'
import { Rail, SiteFooter, Tabs, TopNav } from '../../components/Site/parts'
import { prefersReducedMotion } from '../../components/Site/motion'
import { supportsViewTransitions, withTransition } from '../../components/Site/transition'
import Home from '../Site/Home'
import Projects from '../Site/Projects'
import ProjectDetail from '../Site/ProjectDetail'
import Career from '../Site/Career'
import Contact from '../Site/Contact'
import NotFound from '../Site/NotFound'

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

// Page changes wipe across the grid when the browser has View Transitions;
// otherwise the new page simply replaces the old one.
function usePageChange() {
    const location = useLocation()
    const [shown, setShown] = useState(location)

    useEffect(() => {
        if (location.pathname === shown.pathname) {
            setShown(location)
            return
        }
        const swap = () => {
            setShown(location)
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        }
        if (!prefersReducedMotion() && supportsViewTransitions()) {
            const transition = withTransition('page', swap)
            transition.updateCallbackDone.then(focusTitle, focusTitle)
        } else {
            swap()
            focusTitle()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location])

    return shown
}

// The name of the current page, shown in the mobile bar.
function pageLabel(pathname, copy) {
    if (pathname === '/') return ''
    if (pathname.startsWith('/projets')) return copy.nav.projects
    if (pathname.startsWith('/parcours')) return copy.nav.career
    if (pathname.startsWith('/contact')) return copy.nav.contact
    return ''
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
    const copy = siteCopy[lang]
    const content = useSiteContent()
    const updated = useLastUpdate(lang)
    const shown = usePageChange()
    const site = useMemo(() => ({ content, copy, lang }), [content, copy, lang])
    const lastProject = useMemo(() => latestProject(content.projects.all, lang), [content.projects.all, lang])
    const firstPaint = useRef(true)

    useEffect(() => {
        document.documentElement.lang = lang
    }, [lang])

    // G shows the modular grid the pages are built on (never while typing).
    const [grid, setGrid] = useState(false)
    useEffect(() => {
        const onKey = (e) => {
            if (e.key.toLowerCase() !== 'g' || e.ctrlKey || e.metaKey || e.altKey) return
            if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return
            setGrid((v) => !v)
        }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener('keydown', onKey)
    }, [])

    // Paper by day, ink by night; the browser's own bar follows.
    const theme = themeMode === 'light' ? 'paper' : 'ink'
    useEffect(() => {
        const meta = document.querySelector('meta[name="theme-color"]:not([media])')
        if (meta) meta.setAttribute('content', theme === 'paper' ? '#F2F2F0' : '#0A0A0A')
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
            <div className={`site${grid ? ' show-grid' : ''}`} data-theme={theme}>
                <a className="skip" href="#contenu">
                    {copy.skip}
                </a>
                <Rail copy={copy} header={content.header} lang={lang} pageLabel={pageLabel(shown.pathname, copy)} />
                <div className="site__main">
                    <TopNav copy={copy} />
                    <main id="contenu" key={shown.pathname} className="page">
                        <Switch location={shown}>
                            <Route path="/" exact component={Home} />
                            <Route path="/projets" exact component={Projects} />
                            <Route path="/projets/:slug" component={ProjectDetail} />
                            <Route path="/parcours" component={Career} />
                            <Route path="/contact" component={Contact} />
                            <Route component={NotFound} />
                        </Switch>
                    </main>
                    <SiteFooter copy={copy} lang={lang} header={content.header} contact={content.contact} updated={updated} lastProject={lastProject} hideContact={shown.pathname === '/contact'} />
                </div>
                <Tabs copy={copy} />
            </div>
        </SiteContext.Provider>
    )
}

export default Main
