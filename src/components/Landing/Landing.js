import React, { useContext, useState, useEffect } from 'react';
import { NavHashLink as NavLink } from 'react-router-hash-link';
import { makeStyles } from '@material-ui/core/styles';
import { Button } from '@material-ui/core';
import { motion, AnimatePresence } from 'framer-motion';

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

    const [mousePos, setMousePos] = useState({ x: 500, y: 300 });
    const [roleIndex, setRoleIndex] = useState(0);

    const roles = [
        headerData.title?.[language] || 'Full-Stack Software Engineer',
        language === 'fr' ? 'Spécialiste React & Node.js' : 'React & Node.js Specialist',
        language === 'fr' ? 'Architecte Web & API' : 'Web & API Architect',
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setRoleIndex((prev) => (prev + 1) % roles.length);
        }, 3600);
        return () => clearInterval(interval);
    }, [roles.length]);

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setMousePos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        });
    };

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
            transition: 'all 0.2s ease-out',
            '&:hover': {
                backgroundColor: theme.primary,
                color: '#FFFFFF',
                boxShadow: `0 4px 16px ${theme.primary}50`,
                transform: 'translateY(-2px)',
            },
        },
        contactBtn: {
            backgroundColor: theme.primary,
            color: '#FFFFFF',
            borderRadius: '8px',
            textTransform: 'inherit',
            textDecoration: 'none',
            padding: '0 1.4rem',
            height: '46px',
            fontSize: '0.9rem',
            fontWeight: '600',
            fontFamily: 'var(--font-heading)',
            border: `1.5px solid ${theme.primary}`,
            transition: 'all 0.2s ease-out',
            boxShadow: `0 4px 16px ${theme.primary}40`,
            '&:hover': {
                backgroundColor: 'transparent',
                color: theme.primary,
                transform: 'translateY(-2px)',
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
            id='home'
            style={{ backgroundColor: theme.secondary }}
            onMouseMove={handleMouseMove}
        >
            {/* Interactive dynamic mouse spotlight */}
            <div
                className='landing--spotlight'
                style={{
                    background: `radial-gradient(650px circle at ${mousePos.x}px ${mousePos.y}px, rgba(59, 98, 255, 0.12), transparent 70%)`,
                }}
            />

            {/* Ambient orb */}
            <div className='landing--orb' />

            <motion.div
                className='landing--container'
                variants={containerVariants}
                initial='hidden'
                animate='visible'
            >
                {/* ——— TEXTE ——— */}
                <div className='landing--content'>
                    {/* Badge disponibilité avec radar beacon */}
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
                                <span className='availability-dot-wrapper'>
                                    <span
                                        className='availability-ping'
                                        style={{
                                            backgroundColor:
                                                headerData.availabilityStatus === 'busy'
                                                    ? '#e74c3c'
                                                    : '#22c55e',
                                        }}
                                    />
                                    <span
                                        className='availability-dot'
                                        style={{
                                            backgroundColor:
                                                headerData.availabilityStatus === 'busy'
                                                    ? '#e74c3c'
                                                    : '#22c55e',
                                        }}
                                    />
                                </span>
                                {headerData.availabilityLabel[language]}
                            </div>
                        </motion.div>
                    )}

                    {/* Rôle dynamique / text rotator */}
                    <motion.div className='landing--eyebrow-container' variants={itemVariants}>
                        <span style={{ color: theme.tertiary, opacity: 0.6, fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                            {`// `}
                        </span>
                        <AnimatePresence mode='wait'>
                            <motion.p
                                key={roleIndex}
                                className='landing--eyebrow'
                                style={{ color: theme.primary }}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.3 }}
                            >
                                {roles[roleIndex]}
                            </motion.p>
                        </AnimatePresence>
                        <span className='landing--cursor' style={{ color: theme.primary }} />
                    </motion.div>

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
                            {socials.map((s) => (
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
                                        backgroundColor: theme.secondary70,
                                    }}
                                    whileHover={{
                                        y: -4,
                                        scale: 1.1,
                                        borderColor: theme.primary,
                                        color: theme.primary,
                                        boxShadow: `0 6px 16px ${theme.primary30}`,
                                    }}
                                    whileTap={{ scale: 0.95 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    <span className='landing--social'>{s.icon}</span>
                                </motion.a>
                            ))}
                        </motion.div>
                    )}
                </div>

                {/* ——— PHOTO & FLOATING BADGES ——— */}
                <motion.div
                    className='landing--photo-wrapper'
                    variants={photoVariants}
                    style={{ opacity: drawerOpen ? 0 : 1 }}
                >
                    <motion.div
                        className='landing--photo-inner'
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
                    >
                        {/* Cadre décoratif */}
                        <div
                            className='landing--photo-frame'
                            style={{ borderColor: theme.primary30 }}
                        />

                        {/* Photo */}
                        <img
                            src={headerData.photoUrl}
                            alt={headerData.name}
                            className='landing--img'
                            style={{ borderColor: theme.primary50 }}
                        />

                        {/* Floating Chip 1: Top Right */}
                        <motion.div
                            className='floating-chip floating-chip--top'
                            style={{
                                backgroundColor: theme.secondary70,
                                borderColor: theme.primary50,
                                color: theme.tertiary,
                            }}
                            animate={{ y: [0, -10, 0] }}
                            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
                        >
                            <span>⚡</span>
                            <span>Full-Stack</span>
                        </motion.div>

                        {/* Floating Chip 2: Bottom Left */}
                        <motion.div
                            className='floating-chip floating-chip--left'
                            style={{
                                backgroundColor: theme.secondary70,
                                borderColor: theme.primary50,
                                color: theme.tertiary,
                            }}
                            animate={{ y: [0, 8, 0] }}
                            transition={{ repeat: Infinity, duration: 4.2, ease: 'easeInOut', delay: 0.5 }}
                        >
                            <span>⚛️</span>
                            <span>React · Node</span>
                        </motion.div>

                        {/* Floating Chip 3: Bottom Right */}
                        <motion.div
                            className='floating-chip floating-chip--right'
                            style={{
                                backgroundColor: theme.secondary70,
                                borderColor: theme.primary50,
                                color: theme.tertiary,
                            }}
                            animate={{ y: [0, -7, 0] }}
                            transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut', delay: 1 }}
                        >
                            <span>🚀</span>
                            <span>Web Perf</span>
                        </motion.div>
                    </motion.div>
                </motion.div>
            </motion.div>

            {/* Scroll down indicator */}
            <NavLink to='/#about' smooth spy='true' duration={1200}>
                <motion.div
                    className='landing--scroll-hint'
                    style={{ color: theme.tertiary }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 0.6, y: 0 }}
                    whileHover={{ opacity: 1, scale: 1.1 }}
                    transition={{ delay: 1.2, duration: 0.8 }}
                >
                    <div className='landing--mouse'>
                        <motion.div
                            className='landing--mouse-wheel'
                            style={{ backgroundColor: theme.primary }}
                            animate={{ y: [0, 8, 0], opacity: [1, 0.2, 1] }}
                            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                        />
                    </div>
                </motion.div>
            </NavLink>
        </div>
    );
}

export default Landing;
