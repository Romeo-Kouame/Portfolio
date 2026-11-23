import '../../styles/legacyFonts.css';
import React, { useContext, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link } from 'react-router-dom'
import { makeStyles } from '@material-ui/core/styles';
import { AiOutlineHome } from "react-icons/ai";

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
        const content = [project.projectName, project.projectDesc?.fr, project.projectDesc?.en, ...(project.tags || [])].filter(Boolean).join(' ')
        return content.toLowerCase().includes(search.toLowerCase())
    })

    const useStyles = makeStyles((t) => ({
        search : {
            color: theme.tertiary, 
            width: 'min(100%, 36rem)',
            height: '2.75rem',
            outline: 'none',
            border: 'none',
            borderRadius: '20px',
            padding: '0.95rem 1rem',
            fontFamily: "'Noto Sans TC', sans-serif",
            fontWeight: 500,
            fontSize: '0.9rem',  
            backgroundColor: theme.secondary, 
            boxShadow: theme.type === 'dark' ? 'inset 3px 3px 6px #ffffff10, inset -3px -3px 6px #00000060' : 'inset 3px 3px 6px #ffffffbd, inset -3px -3px 6px #00000030',
            "&::placeholder": {
                color: theme.tertiary80, 
            },
            [t.breakpoints.down('sm')]: {
                width:'100%',
            },
        },
        home: {
            color: theme.secondary,
            position: 'absolute',
            top: 25,
            left: 25,
            padding: '7px',
            borderRadius: '50%',
            boxSizing: 'content-box',
            fontSize: '2rem',
            cursor: 'pointer',
            boxShadow: theme.type === 'dark' ? '3px 3px 6px #ffffff40, -3px -3px 6px #00000050' : '3px 3px 6px #ffffff40, -3px -3px 6px #00000050',
            transition: 'all 0.3s ease-in-out',
            "&:hover": 
            {
                color: theme.tertiary,
                transform: 'scale(1.1)',
            },
            [t.breakpoints.down('sm')]: {
                fontSize: '1.8rem',
            },
        },
    }));

    const classes = useStyles();

    return (
        <div className="projectPage" style={{backgroundColor: theme.secondary}}>
            <Helmet>
                <title>{headerData.name} | Projects</title>
            </Helmet>
            <div className="projectPage-header" style={{backgroundColor:theme.primary}}>
                <Link to="/">
                        <AiOutlineHome className={classes.home}/>
                </Link>
                <h1 className="section-title" style={{color: theme.secondary}}>{t.projects.title}</h1>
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
                                desc={project.projectDesc?.[language] || project.projectDesc?.fr || project.projectDesc?.en || ''}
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
