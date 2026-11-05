import React, { useContext, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link } from 'react-router-dom'
import { makeStyles } from '@material-ui/core/styles';
import { AiOutlineArrowLeft } from "react-icons/ai";

import './ProjectPage.css'
import { SingleProject } from '../../components';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { projectsData as projectsDataFallback } from '../../data/projectsData'
import { headerData as headerDataFallback } from '../../data/headerData'
import { useSectionData } from '../../hooks/useSectionData'

function ProjectPage() {

    const [search, setSearch] = useState('')
    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const projectsData = useSectionData('projects', projectsDataFallback);
    const headerData = useSectionData('header', headerDataFallback);

    const filteredArticles = projectsData.filter((project) => {
        const content = project.projectName + (project.projectDesc?.fr || '') + (project.projectDesc?.en || '') + (project.tags || []).join(' ')
        return content.toLowerCase().includes(search.toLowerCase())
    })

    const useStyles = makeStyles((t) => ({
        search : {
            color: theme.tertiary, 
            width: '100%',
            maxWidth: '460px',
            height: '2.75rem',
            outline: 'none',
            border: `1px solid ${theme.primary30}`,
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            fontFamily: "var(--font-body)",
            fontWeight: 400,
            fontSize: '0.9rem',  
            backgroundColor: theme.secondary70, 
            transition: 'border-color 200ms ease',
            "&:focus": {
                borderColor: theme.primary,
            },
            "&::placeholder": {
                color: theme.tertiary80, 
                opacity: 0.6,
            },
        },
        home: {
            color: theme.tertiary,
            position: 'absolute',
            top: 25,
            left: 25,
            width: '40px',
            height: '40px',
            padding: '8px',
            borderRadius: 'var(--radius-sm)',
            border: `1px solid ${theme.primary30}`,
            backgroundColor: theme.secondary70,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            "&:hover": {
                borderColor: theme.primary50,
                color: theme.primary,
                transform: 'translateX(-2px)',
            },
            [t.breakpoints.down('sm')]: {
                top: 15,
                left: 15,
            },
        },
    }));

    const classes = useStyles();

    return (
        <div className="projectPage" style={{backgroundColor: theme.secondary}}>
            <Helmet>
                <title>{headerData.name} | Projects</title>
            </Helmet>
            <div className="projectPage-header" style={{backgroundColor: theme.secondary, borderBottomColor: theme.primary30}}>
                <Link to="/">
                    <AiOutlineArrowLeft className={classes.home} aria-label="Retour" />
                </Link>
                <span className="projectPage--eyebrow" style={{ color: theme.tertiary }}>{`// catalogue`}</span>
                <h1 style={{color: theme.primary}}>{t.projects.title}</h1>
            </div>
           <div className="projectPage-container">
               <div className="projectPage-search">
                   <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={language === 'fr' ? 'Rechercher un projet...' : 'Search project...'} className={classes.search} />
               </div>
               <div className="project-container">
                   <div className="project-grid">
                        {filteredArticles.map(project => (
                            <SingleProject
                                theme={theme}
                                t={t}
                                key={project.id}
                                id={project.id}
                                name={project.projectName}
                                desc={project.projectDesc[language]}
                                tags={project.tags}
                                code={project.code}
                                demo={project.demo}
                                image={project.imageUrl}
                                problem={project.problem?.[language]}
                                architecture={project.architecture?.[language]}
                                solution={project.solution?.[language]}
                                difficulties={project.difficulties?.[language]}
                                result={project.result?.[language]}
                            />
                        ))}
                   </div>
                </div>
            </div>    
        </div>
    )
}

export default ProjectPage
