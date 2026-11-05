import React, { useContext } from 'react';
import { NavHashLink as NavLink } from 'react-router-hash-link';
import { makeStyles } from '@material-ui/core/styles';
import { Button } from '@material-ui/core';
import { motion } from 'framer-motion';

import './Landing.css';
import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';
import { headerData as headerDataFallback } from '../../data/headerData';
import { contactInfoData } from '../../data/contactInfoData';
import { useSectionData } from '../../hooks/useSectionData';

import {
    FaTwitter,
    FaLinkedin,
    FaGithub,
    FaYoutube,
    FaBlogger,
    FaFacebookF,
    FaWhatsapp,
} from 'react-icons/fa';

/* Animation variants */
const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const photoVariants = {
    hidden: { opacity: 0, scale: 0.94, x: 30 },
    visible: { opacity: 1, scale: 1, x: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.2 } },
};

function Landing() {
    const { theme, drawerOpen } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const headerData = useSectionData('header', headerDataFallback);
    const socialsData = useSectionData('contactInfo', contactInfoData);

    const useStyles = makeStyles((mu) => ({
        resumeBtn: {
            color: theme.primary,
            borderRadius: '8px',
            textTransform: 'inherit',
            textDecoration: 'none',
            padding: '0 1.4rem',
            fontSize: '0.9rem',
            fontWeight: '600',
            height: '46px',
            fontFamily: 'var(--font-heading)',
            border: `1.5px solid ${theme.primary}`,
            transition: '150ms ease-out',
            '&:hover': {
                backgroundColor: theme.primary,
                color: theme.secondary,
            },
        },
        contactBtn: {
            backgroundColor: theme.primary,
            color: theme.secondary,
            borderRadius: '8px',
            textTransform: 'inherit',
            textDecoration: 'none',
            padding: '0 1.4rem',
            height: '46px',
            fontSize: '0.9rem',
            fontWeight: '600',
            fontFamily: 'var(--font-heading)',
            border: `1.5px solid ${theme.primary}`,
            transition: '150ms ease-out',
            '&:hover': {
                backgroundColor: 'transparent',
                color: theme.primary,
            },
        },
    }));

    const classes = useStyles();

    const socials = [
        { key: 'linkedIn', icon: <FaLinkedin />, label: 'LinkedIn' },
        { key: 'github', icon: <FaGithub />, label: 'GitHub' },
        { key: 'twitter', icon: <FaTwitter />, label: 'Twitter' },
        { key: 'whatsapp', icon: <FaWhatsapp />, label: 'WhatsApp' },
        { key: 'facebook', icon: <FaFacebookF />, label: 'Facebook' },
        { key: 'youtube', icon: <FaYoutube />, label: 'YouTube' },
        { key: 'blogger', icon: <FaBlogger />, label: 'Blogger' },
    ].filter((s) => !!socialsData[s.key]);

    return (
        <div
            className='landing'
            style={{ backgroundColor: theme.secondary }}
        >
            {/* Orbe décoratif */}
            <div className='landing--orb' />

            <motion.div
                className='landing--container'
                variants={containerVariants}
                initial='hidden'
                animate='visible'
            >
                {/* ——— TEXTE ——— */}
                <div className='landing--content'>
                    {/* Badge disponibilité */}
                    {headerData.availabilityLabel && headerData.availabilityLabel[language] && (
                        <motion.div variants={itemVariants}>
                            <div
                                className='availability-badge'
                                style={{
                                    borderColor: theme.primary50,
                                    color: theme.tertiary,
                                    backgroundColor: theme.primary30,
                                }}
                            >
                                <span
                                    className='availability-dot'
                                    style={{
                                        backgroundColor:
                                            headerData.availabilityStatus === 'busy'
                                                ? '#e74c3c'
                                                : '#22c55e',
                                    }}
                                />
                                {headerData.availabilityLabel[language]}
                            </div>
                        </motion.div>
                    )}

                    {/* Rôle / eyebrow */}
                    {headerData.title && headerData.title[language] && (
                        <motion.p
                            className='landing--eyebrow'
                            style={{ color: theme.tertiary70 || theme.tertiary }}
                            variants={itemVariants}
                        >
                            {`// ${headerData.title[language]}`}
                        </motion.p>
                    )}

                    {/* Nom */}
                    <motion.h1
                        className='landing--name'
                        style={{ color: theme.tertiary }}
                        variants={itemVariants}
                    >
                        {headerData.name}
                    </motion.h1>

                    {/* Description */}
                    {headerData.description && headerData.description[language] && (
                        <motion.p
                            className='landing--desc'
                            style={{ color: theme.tertiary }}
                            variants={itemVariants}
                        >
                            {headerData.description[language]}
                        </motion.p>
                    )}

                    {/* CTA Buttons */}
                    <motion.div className='lcr-buttonContainer' variants={itemVariants}>
                        <NavLink to='/#contacts' smooth spy='true' duration={1800}>
                            <Button className={classes.contactBtn}>
                                {t.landing.contact}
                            </Button>
                        </NavLink>
                        {headerData.resumeUrl && (
                            <a
                                href={headerData.resumeUrl}
                                download='CV_Roméo_Kouamé_Dev_Full-Stack.pdf'
                                target='_blank'
                                rel='noreferrer'
                            >
                                <Button className={classes.resumeBtn}>
                                    {t.landing.downloadCV}
                                </Button>
                            </a>
                        )}
                    </motion.div>

                    {/* Réseaux sociaux */}
                    {socials.length > 0 && (
                        <motion.div className='landing--socials' variants={itemVariants}>
                            {socials.map((s, i) => (
                                <motion.a
                                    key={s.key}
                                    href={socialsData[s.key]}
                                    target='_blank'
                                    rel='noreferrer'
                                    aria-label={s.label}
                                    className='landing--social-link'
                                    style={{
                                        borderColor: theme.primary30,
                                        color: theme.tertiary,
                                        backgroundColor: 'transparent',
                                    }}
                                    whileHover={{
                                        y: -4,
                                        borderColor: theme.primary,
                                        color: theme.primary,
                                        backgroundColor: theme.primary30,
                                    }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <span className='landing--social'>{s.icon}</span>
                                </motion.a>
                            ))}
                        </motion.div>
                    )}
                </div>

                {/* ——— PHOTO ——— */}
                <motion.div
                    className='landing--photo-wrapper'
                    variants={photoVariants}
                    style={{ opacity: drawerOpen ? 0 : 1 }}
                >
                    <div
                        className='landing--photo-frame'
                        style={{ borderColor: theme.primary30 }}
                    />
                    <img
                        src={headerData.photoUrl}
                        alt={headerData.name}
                        className='landing--img'
                        style={{ borderColor: theme.primary50 }}
                    />
                </motion.div>
            </motion.div>
        </div>
    );
}

export default Landing;
