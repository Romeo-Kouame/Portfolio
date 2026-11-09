import React from 'react'
import { Helmet } from 'react-helmet'

import { Navbar, Footer, Landing, About, Skills, Education, Contacts, Projects, Services, Achievement } from '../../components'
import { headerData as headerFallback } from '../../data/headerData'
import { useSectionData } from '../../hooks/useSectionData'

function Main() {
    const headerData = useSectionData('header', headerFallback);
    return (
        <div>
            <Helmet>
                <title>{headerData.name} - Portfolio</title>
            </Helmet>

            <Navbar />        
            <Landing />
            <About />
            <Projects />
            <Education />
            <Skills />
            <Achievement />
            <Services />
            <Contacts />
            <Footer />
        </div>
    )
}

export default Main
