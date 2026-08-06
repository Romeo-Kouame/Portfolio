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

    const hasCaseStudy = Boolean(problem || architecture || solution || difficulties || result);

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
            <div
                key={id}
                className='singleProject'
                style={{ backgroundColor: theme.primary400, cursor: hasCaseStudy ? 'pointer' : 'default' }}
                onClick={() => hasCaseStudy && setOpen(true)}
            >
                <div className='projectContent'>
                    <h2
                        id={name.replace(' ', '-').toLowerCase()}
                        style={{ color: theme.tertiary }}
                    >
                        {name}
                    </h2>
                    <img src={image ? image : placeholder} alt={name} />
                    <div className='project--showcaseBtn' onClick={(e) => e.stopPropagation()}>
                        <a
                            href={demo}
                            target='_blank'
                            rel='noreferrer'
                            className={classes.iconBtn}
                            aria-labelledby={`${name
                                .replace(' ', '-')
                                .toLowerCase()} ${name
                                .replace(' ', '-')
                                .toLowerCase()}-demo`}
                        >
                            <FaPlay
                                id={`${name
                                    .replace(' ', '-')
                                    .toLowerCase()}-demo`}
                                className={classes.icon}
                                aria-label='Demo'
                            />
                        </a>
                        <a
                            href={code}
                            target='_blank'
                            rel='noreferrer'
                            className={classes.iconBtn}
                            aria-labelledby={`${name
                                .replace(' ', '-')
                                .toLowerCase()} ${name
                                .replace(' ', '-')
                                .toLowerCase()}-code`}
                        >
                            <FaCode
                                id={`${name
                                    .replace(' ', '-')
                                    .toLowerCase()}-code`}
                                className={classes.icon}
                                aria-label='Code'
                            />
                        </a>
                    </div>
                </div>
                <p
                    className='project--desc'
                    style={{
                        background: theme.secondary,
                        color: theme.tertiary,
                    }}
                >
                    {desc}
                </p>
                <div
                    className='project--lang'
                    style={{
                        background: theme.secondary,
                        color: theme.tertiary80,
                    }}
                >
                    {tags.map((tag, id) => (
                        <span key={id}>{tag}</span>
                    ))}
                </div>
            </div>
        </Fade>

            {hasCaseStudy && (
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
                            {problem && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.problem}: </strong>{problem}</p>
                            )}
                            {architecture && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.architecture}: </strong>{architecture}</p>
                            )}
                            {solution && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.solution}: </strong>{solution}</p>
                            )}
                            {tags && tags.length > 0 && (
                                <p style={{ color: theme.tertiary80 }}><strong style={{ color: theme.tertiary }}>{t.projects.technologies}: </strong>{tags.join(', ')}</p>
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
