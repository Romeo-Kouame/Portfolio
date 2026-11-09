import React, { useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { Dialog, DialogContent } from '@material-ui/core';
import { FaPlay, FaCode } from 'react-icons/fa';
import { IoClose } from 'react-icons/io5';
import Fade from 'react-reveal/Fade';

import placeholder from '../../../assets/png/placeholder.png';
import './SingleProject.css';

function SingleProject({ id, name, desc, tags, code, demo, image, theme, problem, architecture, solution, difficulties, result, t }) {
    const [open, setOpen] = useState(false);

    const hasProjectDetails = Boolean(desc || problem || architecture || solution || difficulties || result);
    const projectTags = Array.isArray(tags) ? tags : [];
    const isSpecificLink = (url) => Boolean(url && !/^https?:\/\/github\.com\/romeokouame\/?$/i.test(url.trim()));
    const hasDemo = isSpecificLink(demo);
    const hasCode = isSpecificLink(code);

    const useStyles = makeStyles((t) => ({
        iconBtn: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: 50,
            border: `2px solid ${theme.tertiary}`,
            color: theme.tertiary,
            transition: 'all 0.2s',
            '&:hover': {
                backgroundColor: theme.secondary,
                color: theme.primary,
                transform: 'scale(1.1)',
                border: `2px solid ${theme.secondary}`,
            },
        },
        icon: {
            fontSize: '1.1rem',
            transition: 'all 0.2s',
            '&:hover': {},
        },
        dialogPaper: {
            backgroundColor: theme.secondary,
            borderRadius: '16px',
        },
    }));

    const classes = useStyles();

    return (
        <>
        <Fade bottom>
            <article
                key={id}
                className='singleProject'
                style={{
                    backgroundColor: theme.type === 'dark' ? '#24262a' : '#ffffff',
                    borderColor: theme.primary30,
                }}
            >
                <div className='project-image-frame'>
                    <img className='project-cover' src={image || placeholder} alt={`Aperçu du projet ${name}`} />
                    <span className='project-image-overlay' aria-hidden='true' />
                </div>
                <div className='projectContent'>
                    <div className='project-card-heading'>
                        <h2 style={{ color: theme.tertiary }}>{name}</h2>
                        <div className='project--showcaseBtn'>
                            {hasDemo && (
                                <a href={demo} target='_blank' rel='noreferrer' className={classes.iconBtn} aria-label={`${t.projects.demo}: ${name}`}>
                                    <FaPlay className={classes.icon} aria-hidden='true' />
                                </a>
                            )}
                            {hasCode && (
                                <a href={code} target='_blank' rel='noreferrer' className={classes.iconBtn} aria-label={`${t.projects.code}: ${name}`}>
                                    <FaCode className={classes.icon} aria-hidden='true' />
                                </a>
                            )}
                        </div>
                    </div>
                    <p className='project--desc' style={{ color: theme.tertiary80 }}>{desc}</p>
                    {projectTags.length > 0 && (
                        <ul className='project--lang' aria-label={t.projects.technologies}>
                            {projectTags.map((tag, tagIndex) => (
                                <li key={`${tag}-${tagIndex}`} style={{ backgroundColor: theme.primary30, color: theme.tertiary }}>{tag}</li>
                            ))}
                        </ul>
                    )}
                    {hasProjectDetails && (
                        <button
                            type='button'
                            className='project-details-btn'
                            style={{ color: theme.primary }}
                            onClick={() => setOpen(true)}
                        >
                            {t.projects.viewDetails}
                        </button>
                    )}
                </div>
            </article>
        </Fade>

            {hasProjectDetails && (
                <Dialog
                    open={open}
                    onClose={() => setOpen(false)}
                    maxWidth='sm'
                    fullWidth
                    classes={{ paper: classes.dialogPaper }}
                >
                    <DialogContent>
                        <div className='project-caseStudy'>
                            <div className='project-caseStudy--header'>
                                <h3 style={{ color: theme.primary }}>{name}</h3>
                                <IoClose
                                    className='project-caseStudy--close'
                                    style={{ color: theme.tertiary }}
                                    onClick={() => setOpen(false)}
                                />
                            </div>
                            {desc && <p style={{ color: theme.tertiary80 }}>{desc}</p>}
                            {problem && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.problem}: </strong>{problem}</p>
                            )}
                            {architecture && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.architecture}: </strong>{architecture}</p>
                            )}
                            {solution && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.solution}: </strong>{solution}</p>
                            )}
                            {projectTags.length > 0 && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.technologies}: </strong>{projectTags.join(', ')}</p>
                            )}
                            {difficulties && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.difficulties}: </strong>{difficulties}</p>
                            )}
                            {result && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.result}: </strong>{result}</p>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </>
    );
}

export default SingleProject;
