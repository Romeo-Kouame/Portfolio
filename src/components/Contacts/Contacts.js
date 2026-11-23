import React, { useContext, useState } from 'react';
import { Snackbar, IconButton, SnackbarContent } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import isEmail from 'validator/lib/isEmail';
import { makeStyles } from '@material-ui/core/styles';
import { motion } from 'framer-motion';
import {
    FaTwitter,
    FaLinkedinIn,
    FaGithub,
    FaYoutube,
    FaBloggerB,
    FaRedditAlien,
    FaStackOverflow,
    FaCodepen,
    FaInstagram,
    FaGitlab,
    FaMediumM,
    FaFacebookF,
    FaWhatsapp,
    FaEnvelopeOpenText,
} from 'react-icons/fa';
import { AiOutlineSend, AiOutlineCheckCircle } from 'react-icons/ai';
import { FiPhone, FiAtSign } from 'react-icons/fi';
import { HiOutlineLocationMarker } from 'react-icons/hi';

import { ThemeContext } from '../../contexts/ThemeContext';
import { LanguageContext } from '../../contexts/LanguageContext';

import { contactInfoData } from '../../data/contactInfoData';
import { useSectionData } from '../../hooks/useSectionData';
import { externalUrl } from '../../utils/externalUrl';
import { siteCopyFallback } from '../../data/siteCopyData';
import './Contacts.css';

function Contacts() {
    const [open, setOpen] = useState(false);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');

    const [success, setSuccess] = useState(false);
    const [sending, setSending] = useState(false);
    const [errMsg, setErrMsg] = useState('');

    const { theme } = useContext(ThemeContext);
    const { language, t } = useContext(LanguageContext);
    const contactInfo = useSectionData('contactInfo', contactInfoData);
    const siteCopy = useSectionData('siteCopy', siteCopyFallback);
    const glassStyles = {
        '--glass-surface': theme.type === 'dark' ? 'rgba(255, 255, 255, .055)' : 'rgba(255, 255, 255, .58)',
        '--glass-border': theme.type === 'dark' ? 'rgba(226, 232, 240, .16)' : 'rgba(30, 41, 59, .12)',
        '--glass-field': theme.type === 'dark' ? 'rgba(8, 17, 32, .3)' : 'rgba(255, 255, 255, .42)',
        '--glass-shadow': theme.type === 'dark' ? '0 25px 70px rgba(0, 0, 0, .24)' : '0 25px 70px rgba(24, 39, 75, .11)',
    };

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setOpen(false);
    };

    const useStyles = makeStyles((t) => ({
        input: {
            border: '1px solid var(--glass-border)',
            backgroundColor: 'var(--glass-field)',
            color: `${theme.tertiary}`,
            fontFamily: 'var(--primaryFont)',
            fontWeight: 500,
            backdropFilter: 'blur(14px)',
            transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out, background-color 0.2s ease-in-out',
            '&:focus': {
                border: `1px solid ${theme.primary}`,
                boxShadow: `0 0 0 3px ${theme.primary30}`,
            },
        },
        message: {
            border: '1px solid var(--glass-border)',
            backgroundColor: 'var(--glass-field)',
            color: `${theme.tertiary}`,
            fontFamily: 'var(--primaryFont)',
            fontWeight: 500,
            backdropFilter: 'blur(14px)',
            transition: 'border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out, background-color 0.2s ease-in-out',
            '&:focus': {
                border: `1px solid ${theme.primary}`,
                boxShadow: `0 0 0 3px ${theme.primary30}`,
            },
        },
        label: {
            backgroundColor: 'transparent',
            color: `${theme.primary}`,
            fontFamily: 'var(--primaryFont)',
            fontWeight: 600,
            fontSize: '0.9rem',
            padding: '0 5px',
            transform: 'translate(25px,50%)',
            display: 'inline-flex',
        },
        socialIcon: {
            width: '45px',
            height: '45px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '21px',
            backgroundColor: theme.primary,
            color: theme.secondary,
            transition: '250ms ease-in-out',
            '&:hover': {
                transform: 'scale(1.1)',
                color: theme.secondary,
                backgroundColor: theme.tertiary,
            },
        },
        detailsIcon: {
            backgroundColor: theme.primary,
            color: theme.secondary,
            borderRadius: '50%',
            width: '45px',
            height: '45px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '23px',
            transition: '250ms ease-in-out',
            flexShrink: 0,
            '&:hover': {
                transform: 'scale(1.1)',
                color: theme.secondary,
                backgroundColor: theme.tertiary,
            },
        },
        submitBtn: {
            backgroundColor: theme.primary,
            color: theme.secondary,
            transition: '250ms ease-in-out',
            '&:hover': {
                transform: 'scale(1.08)',
                color: theme.secondary,
                backgroundColor: theme.tertiary,
            },
        },
    }));

    const classes = useStyles();

    const handleContactForm = async (e) => {
        e.preventDefault();

        if (name && email && message) {
            if (isEmail(email)) {
                setSending(true);
                try {
                    const res = await fetch('/api/contact', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email, phone, message }),
                    });
                    if (!res.ok) {
                        const json = await res.json().catch(() => null);
                        throw new Error((json && json.error) || t.contacts.sendError);
                    }

                    setSuccess(true);
                    setErrMsg('');

                    setName('');
                    setEmail('');
                    setPhone('');
                    setMessage('');
                    setOpen(false);
                } catch (err) {
                    setErrMsg(err.message);
                    setOpen(true);
                } finally {
                    setSending(false);
                }
            } else {
                setErrMsg(t.contacts.invalidEmail);
                setOpen(true);
            }
        } else {
            setErrMsg(t.contacts.fillAllFields);
            setOpen(true);
        }
    };

    return (
        <div
            className='contacts'
            id='contacts'
            style={{
                backgroundColor: theme.secondary,
                backgroundImage: `radial-gradient(circle at 10% 15%, ${theme.primary30}, transparent 36%), radial-gradient(circle at 82% 84%, ${theme.primary30}, transparent 34%)`,
            }}
        >
            <div className='contacts--container'>
                <h1 className="section-title" style={{ color: theme.primary }}>{t.contacts.title}</h1>
                <p className='contacts--headline' style={{ color: theme.tertiary }}>{siteCopy.contactHeadline?.[language] || t.contacts.headline}</p>
                <div className='contacts-body'>
                    <div className='contacts-form' style={glassStyles}>
                        <form onSubmit={handleContactForm}>
                            <div className='input-container'>
                                <label htmlFor='Name' className={classes.label}>
                                    {t.contacts.name}
                                </label>
                                <input
                                    placeholder={t.contacts.namePlaceholder}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    type='text'
                                    name='Name'
                                    className={`form-input ${classes.input}`}
                                />
                            </div>
                            <div className='input-container'>
                                <label
                                    htmlFor='Email'
                                    className={classes.label}
                                >
                                    {t.contacts.email}
                                </label>
                                <input
                                    placeholder={t.contacts.emailPlaceholder}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    type='email'
                                    name='Email'
                                    className={`form-input ${classes.input}`}
                                />
                            </div>
                            <div className='input-container'>
                                <label
                                    htmlFor='Phone'
                                    className={classes.label}
                                >
                                    {t.contacts.phone} ({t.contacts.optional})
                                </label>
                                <input
                                    placeholder={t.contacts.phonePlaceholder}
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    type='tel'
                                    name='Phone'
                                    className={`form-input ${classes.input}`}
                                />
                            </div>
                            <div className='input-container'>
                                <label
                                    htmlFor='Message'
                                    className={classes.label}
                                >
                                    {t.contacts.message}
                                </label>
                                <textarea
                                    placeholder={t.contacts.messagePlaceholder}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    type='text'
                                    name='Message'
                                    className={`form-message ${classes.message}`}
                                />
                            </div>

                            <div className='submit-btn'>
                                <button
                                    type='submit'
                                    className={classes.submitBtn}
                                    disabled={sending}
                                >
                                    <p>{!success ? (sending ? t.contacts.sending : t.contacts.send) : t.contacts.sent}</p>
                                    <div className='submit-icon'>
                                        <AiOutlineSend
                                            className='send-icon'
                                            style={{
                                                animation: !success
                                                    ? 'initial'
                                                    : 'fly 0.8s linear both',
                                                position: success
                                                    ? 'absolute'
                                                    : 'initial',
                                            }}
                                        />
                                        <AiOutlineCheckCircle
                                            className='success-icon'
                                            style={{
                                                display: !success
                                                    ? 'none'
                                                    : 'inline-flex',
                                                opacity: !success ? '0' : '1',
                                            }}
                                        />
                                    </div>
                                </button>
                            </div>
                        </form>
                        <Snackbar
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'center',
                            }}
                            open={open}
                            autoHideDuration={4000}
                            onClose={handleClose}
                        >
                            <SnackbarContent
                                action={
                                    <React.Fragment>
                                        <IconButton
                                            size='small'
                                            aria-label='close'
                                            color='inherit'
                                            onClick={handleClose}
                                        >
                                            <CloseIcon fontSize='small' />
                                        </IconButton>
                                    </React.Fragment>
                                }
                                style={{
                                    backgroundColor: theme.primary,
                                    color: theme.secondary,
                                    fontFamily: 'var(--primaryFont)',
                                }}
                                message={errMsg}
                            />
                        </Snackbar>
                    </div>

                    <div className='contacts-details'>
                        <a
                            href={`mailto:${contactInfo.email}`}
                            className='personal-details'
                        >
                            <motion.div
                                className={classes.detailsIcon}
                                whileHover={{ scale: 1.12, rotate: -6 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FiAtSign />
                            </motion.div>
                            <p style={{ color: theme.tertiary }}>
                                {contactInfo.email}
                            </p>
                        </a>
                        <a
                            href={`tel:${contactInfo.phone}`}
                            className='personal-details'
                        >
                            <motion.div
                                className={classes.detailsIcon}
                                whileHover={{ scale: 1.12, rotate: -6 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <FiPhone />
                            </motion.div>
                            <p style={{ color: theme.tertiary }}>
                                {contactInfo.phone}
                            </p>
                        </a>
                        <div className='personal-details'>
                            <motion.div
                                className={classes.detailsIcon}
                                whileHover={{ scale: 1.12, rotate: -6 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <HiOutlineLocationMarker />
                            </motion.div>
                            <p style={{ color: theme.tertiary }}>
                                {contactInfo.address[language]}
                            </p>
                        </div>

                        <div className='socialmedia-icons'>
                            {contactInfo.twitter && (
                                <motion.a
                                    href={externalUrl(contactInfo.twitter)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaTwitter aria-label='Twitter' />
                                </motion.a>
                            )}
                            {contactInfo.github && (
                                <motion.a
                                    href={externalUrl(contactInfo.github)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaGithub aria-label='GitHub' />
                                </motion.a>
                            )}
                            {contactInfo.linkedIn && (
                                <motion.a
                                    href={externalUrl(contactInfo.linkedIn)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaLinkedinIn aria-label='LinkedIn' />
                                </motion.a>
                            )}
                            {contactInfo.whatsapp && (
                                <motion.a
                                    href={externalUrl(contactInfo.whatsapp)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaWhatsapp aria-label='WhatsApp' />
                                </motion.a>
                            )}
                            {contactInfo.facebook && (
                                <motion.a
                                    href={externalUrl(contactInfo.facebook)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaFacebookF aria-label='Facebook' />
                                </motion.a>
                            )}
                            {contactInfo.instagram && (
                                <motion.a
                                    href={externalUrl(contactInfo.instagram)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaInstagram aria-label='Instagram' />
                                </motion.a>
                            )}
                            {contactInfo.medium && (
                                <motion.a
                                    href={externalUrl(contactInfo.medium)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaMediumM aria-label='Medium' />
                                </motion.a>
                            )}
                            {contactInfo.blogger && (
                                <motion.a
                                    href={externalUrl(contactInfo.blogger)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaBloggerB aria-label='Blogger' />
                                </motion.a>
                            )}
                            {contactInfo.youtube && (
                                <motion.a
                                    href={externalUrl(contactInfo.youtube)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaYoutube aria-label='YouTube' />
                                </motion.a>
                            )}
                            {contactInfo.reddit && (
                                <motion.a
                                    href={externalUrl(contactInfo.reddit)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaRedditAlien aria-label='Reddit' />
                                </motion.a>
                            )}
                            {contactInfo.stackOverflow && (
                                <motion.a
                                    href={externalUrl(contactInfo.stackOverflow)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaStackOverflow aria-label='Stack Overflow' />
                                </motion.a>
                            )}
                            {contactInfo.codepen && (
                                <motion.a
                                    href={externalUrl(contactInfo.codepen)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaCodepen aria-label='CodePen' />
                                </motion.a>
                            )}
                            {contactInfo.gitlab && (
                                <motion.a
                                    href={externalUrl(contactInfo.gitlab)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className={classes.socialIcon}
                                    whileHover={{ scale: 1.15, rotate: 6 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                                >
                                    <FaGitlab aria-label='GitLab' />
                                </motion.a>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <FaEnvelopeOpenText
                className='contacts--img'
                style={{ width: '280px', height: '280px', color: theme.primary }}
                aria-hidden='true'
            />
        </div>
    );
}

export default Contacts;
