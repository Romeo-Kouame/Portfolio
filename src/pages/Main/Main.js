import React from 'react'
import { Helmet } from 'react-helmet'

import { Dossier } from '../../components'
import { headerData as headerFallback } from '../../data/headerData'
import { useSectionData } from '../../hooks/useSectionData'

function Main() {
    const headerData = useSectionData('header', headerFallback);
    return (
        <>
            <Helmet>
                <title>{`${headerData.name} — Portfolio`}</title>
            </Helmet>
            <Dossier />
        </>
    )
}

export default Main
