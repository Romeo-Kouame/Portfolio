import React, { useContext } from 'react';
import { Button } from '@material-ui/core';
import { NavHashLink as NavLink } from 'react-router-hash-link';
import { makeStyles } from '@material-ui/core/styles';
import { motion } from 'framer-motion';

import './Landing.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { headerData as headerDataFallback } from '../../data/headerData';
import { contactInfoData } from '../../data/contactInfoData';
import { useSectionData } from '../../hooks/useSectionData';
import { externalUrl } from '../../utils/externalUrl';

import {
    FaTwitter,
    FaLinkedin,
    FaGithub,
    FaYoutube,
    FaBlogger,
    FaFacebookF,
    FaWhatsapp,
} from 'react-icons/fa';

function Landing() {
    const { theme, drawerOpen } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const headerData = useSectionData('header', headerDataFallback);
    const socialsData = useSectionData('contactInfo', contactInfoData);
    const resumeUrl = headerData.resumeUrl || headerDataFallback.resumeUrl;

    const useStyles = makeStyles((t) => ({
        resumeBtn: {
            color: theme.primary,
            borderRadius: '30px',
            textTransform: 'inherit',
            textDecoration: 'none',
            minWidth: '150px',
            width: 'auto',
            padding: '0 1.2rem',
            fontSize: '0.85rem',
            fontWeight: '500',
            height: '50px',
            fontFamily: 'var(--primaryFont)',
            border: `3px solid ${theme.primary}`,
            transition: '100ms ease-out',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            '&:hover': {
                backgroundColor: theme.tertiary,
                color: theme.secondary,
                border: `3px solid ${theme.tertiary}`,
            },
            [t.breakpoints.down('sm')]: {
                width: 'auto',
                minWidth: '180px',
            },
        },
        contactBtn: {
            backgroundColor: theme.primary,
            color: theme.secondary,
            borderRadius: '30px',
            textTransform: 'inherit',
            textDecoration: 'none',
            minWidth: '150px',
            width: 'auto',
            padding: '0 1.2rem',
            height: '50px',
            fontSize: '0.85rem',
            fontWeight: '500',
            fontFamily: 'var(--primaryFont)',
            border: `3px solid ${theme.primary}`,
            transition: '100ms ease-out',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            '&:hover': {
                backgroundColor: theme.secondary,
                color: theme.tertiary,
                border: `3px solid ${theme.tertiary}`,
            },
            [t.breakpoints.down('sm')]: {
                display: 'flex',
                minWidth: '180px',
            },
        },
    }));

    const classes = useStyles();

    return (
        <div className='landing'>
            <div className='landing--container' style={{ backgroundColor: theme.secondary }}>
                <div
                    className='landing--container-left'
                    style={{ backgroundColor: theme.type === 'dark' ? '#111C2D' : '#E5F2F7' }}
                >
                    <div className='lcl--content'>
                        {socialsData.linkedIn && (
                            <motion.a
                                href={externalUrl(socialsData.linkedIn)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaLinkedin
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='LinkedIn'
                                />
                            </motion.a>
                        )}
                        {socialsData.github && (
                            <motion.a
                                href={externalUrl(socialsData.github)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaGithub
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='GitHub'
                                />
                            </motion.a>
                        )}
                        {socialsData.whatsapp && (
                            <motion.a
                                href={externalUrl(socialsData.whatsapp)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaWhatsapp
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='WhatsApp'
                                />
                            </motion.a>
                        )}
                        {socialsData.facebook && (
                            <motion.a
                                href={externalUrl(socialsData.facebook)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaFacebookF
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='Facebook'
                                />
                            </motion.a>
                        )}
                        {socialsData.twitter && (
                            <motion.a
                                href={externalUrl(socialsData.twitter)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaTwitter
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='Twitter'
                                />
                            </motion.a>
                        )}
                        {socialsData.youtube && (
                            <motion.a
                                href={externalUrl(socialsData.youtube)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaYoutube
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='YouTube'
                                />
                            </motion.a>
                        )}
                        {socialsData.blogger && (
                            <motion.a
                                href={externalUrl(socialsData.blogger)}
                                target='_blank'
                                rel='noreferrer'
                                whileHover={{ scale: 1.15, rotate: 6 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FaBlogger
                                    className='landing--social'
                                    style={{ color: theme.primary }}
                                    aria-label='Blogger'
                                />
                            </motion.a>
                        )}
                    </div>
                </div>
                <img
                    src={headerData.photoUrl}
                    alt=''
                    className='landing--img'
                    style={{
                        opacity: `${drawerOpen ? '0' : '1'}`,
                        borderColor: theme.secondary,
                    }}
                />
                <div
                    className='landing--container-right'
                    style={{ backgroundColor: theme.secondary }}
                >
                    <div
                        className='lcr--content'
                        style={{ color: theme.tertiary }}
                    >
                        {headerData.availabilityLabel && headerData.availabilityLabel[language] && (
                            <div
                                className="availability-badge"
                                style={{ borderColor: theme.primary, color: theme.tertiary }}
                            >
                                <span
                                    className="availability-dot"
                                    style={{
                                        backgroundColor:
                                            headerData.availabilityStatus === 'busy' ? '#e74c3c' : '#2ecc71',
                                    }}
                                />
                                {headerData.availabilityLabel[language]}
                            </div>
                        )}
                        <h6>{headerData.title[language]}</h6>
                        <h1>{headerData.name}</h1>
                        <p>{headerData.description[language]}</p>

                        <div className='lcr-buttonContainer'>
                            {resumeUrl && (
                                <a
                                    href={resumeUrl}
                                    download='CV_Roméo_Kouamé__Dev_Full-Stack.pdf'
                                    target='_blank'
                                    rel='noreferrer'
                                >
                                    <Button className={classes.resumeBtn}>
                                        {t.landing.downloadCV}
                                    </Button>
                                </a>
                            )}
                            <NavLink
                                to='/#contacts'
                                smooth={true}
                                spy='true'
                                duration={2000}
                            >
                                <Button className={classes.contactBtn}>
                                    {t.landing.contact}
                                </Button>
                            </NavLink>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Landing;
