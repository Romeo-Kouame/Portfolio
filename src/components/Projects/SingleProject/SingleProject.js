import React, { useState } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { Dialog, DialogContent } from '@material-ui/core';
import { FaExternalLinkAlt, FaGithub } from 'react-icons/fa';
import { IoClose } from 'react-icons/io5';
import { motion } from 'framer-motion';

import placeholder from '../../../assets/png/placeholder.png';
import './SingleProject.css';

function SingleProject({ id, name, desc, tags, code, demo, image, theme, problem, architecture, solution, difficulties, result, t }) {
    const [open, setOpen] = useState(false);

    const hasCaseStudy = Boolean(problem || architecture || solution || difficulties || result);

    const useStyles = makeStyles(() => ({
        iconBtn: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 36,
            height: 36,
            borderRadius: 8,
            border: `1px solid ${theme.primary50}`,
            color: theme.tertiary70 || theme.tertiary,
            backgroundColor: 'transparent',
            transition: 'all 0.2s',
            '&:hover': {
                backgroundColor: theme.primary,
                color: theme.secondary,
                border: `1px solid ${theme.primary}`,
                transform: 'translateY(-2px)',
            },
        },
        icon: {
            fontSize: '0.9rem',
        },
        dialogPaper: {
            backgroundColor: theme.secondary,
            borderRadius: '16px',
            border: `1px solid ${theme.primary30}`,
        },
    }));

    const classes = useStyles();

    return (
        <>
        <motion.div
            key={id}
            className='singleProject'
            style={{
                backgroundColor: theme.secondary70 || theme.secondary,
                borderColor: theme.primary30,
                cursor: hasCaseStudy ? 'pointer' : 'default',
            }}
            whileHover={{ y: -8, boxShadow: `0 20px 48px ${theme.primary30}`, borderColor: theme.primary50 }}
            onClick={() => hasCaseStudy && setOpen(true)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className='projectContent'>
                {/* Image */}
                <div className='singleProject--img-wrapper'>
                    <img src={image ? image : placeholder} alt={name} />
                </div>

                {/* Info */}
                <div className='singleProject--info'>
                    <h2
                        id={name.replace(/ /g, '-').toLowerCase()}
                        style={{ color: theme.tertiary }}
                    >
                        {name}
                    </h2>

                    {desc && (
                        <p className='project--desc' style={{ color: theme.tertiary70 || theme.tertiary }}>
                            {desc}
                        </p>
                    )}

                    {/* Tags */}
                    {tags && tags.length > 0 && (
                        <div className='project--lang'>
                            {tags.map((tag, i) => (
                                <span
                                    key={i}
                                    style={{
                                        borderColor: theme.primary30,
                                        color: theme.primary,
                                        backgroundColor: theme.primary30,
                                    }}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Boutons */}
                    <div className='project--showcaseBtn' onClick={(e) => e.stopPropagation()}>
                        {demo && (
                            <a
                                href={demo}
                                target='_blank'
                                rel='noreferrer'
                                className={classes.iconBtn}
                                aria-label={`${name} — Démo`}
                            >
                                <FaExternalLinkAlt className={classes.icon} />
                            </a>
                        )}
                        {code && (
                            <a
                                href={code}
                                target='_blank'
                                rel='noreferrer'
                                className={classes.iconBtn}
                                aria-label={`${name} — Code`}
                            >
                                <FaGithub className={classes.icon} />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>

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
