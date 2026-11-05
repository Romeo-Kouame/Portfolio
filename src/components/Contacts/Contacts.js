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

    const handleClose = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setOpen(false);
    };

    const useStyles = makeStyles((t) => ({
        input: {
            border: `1px solid ${theme.primary50}`,
            backgroundColor: `${theme.secondary}`,
            color: `${theme.tertiary}`,
            fontFamily: 'var(--font-body)',
            fontWeight: 400,
            transition: 'border 0.15s ease-out',
            '&:focus': {
                border: `1px solid ${theme.primary}`,
            },
        },
        message: {
            border: `1px solid ${theme.primary50}`,
            backgroundColor: `${theme.secondary}`,
            color: `${theme.tertiary}`,
            fontFamily: 'var(--font-body)',
            fontWeight: 400,
            transition: 'border 0.15s ease-out',
            '&:focus': {
                border: `1px solid ${theme.primary}`,
            },
        },
        label: {
            backgroundColor: `${theme.secondary}`,
            color: `${theme.tertiary70 || theme.tertiary}`,
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            fontSize: '0.75rem',
            letterSpacing: '0.03em',
            padding: '0 5px',
            transform: 'translate(14px, 50%)',
            display: 'inline-flex',
        },
        socialIcon: {
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            border: `1px solid ${theme.primary50}`,
            backgroundColor: theme.primary30,
            color: theme.primary,
            transition: '200ms ease-out',
            '&:hover': {
                transform: 'translateY(-3px)',
                backgroundColor: theme.primary,
                color: theme.secondary,
                border: `1px solid ${theme.primary}`,
            },
        },
        detailsIcon: {
            backgroundColor: theme.primary30,
            color: theme.primary,
            border: `1px solid ${theme.primary50}`,
            borderRadius: '10px',
            width: '42px',
            height: '42px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            transition: '200ms ease-out',
            flexShrink: 0,
            '&:hover': {
                backgroundColor: theme.primary,
                color: theme.secondary,
            },
        },
        submitBtn: {
            backgroundColor: theme.primary,
            color: theme.secondary,
            transition: '150ms ease-out',
            '&:hover': {
                opacity: 0.88,
                backgroundColor: theme.primary,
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
            style={{ backgroundColor: theme.secondary }}
        >
            <div className='contacts--container'>
                <span className="contacts--eyebrow" style={{ color: theme.tertiary }}>{`// contact`}</span>
                <h1 style={{ color: theme.primary }}>{t.contacts.title}</h1>
                <p className='contacts--headline' style={{ color: theme.tertiary }}>{t.contacts.headline}</p>
                <div className='contacts-body'>
                    <div className='contacts-form'>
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
                                    href={contactInfo.twitter}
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
                                    href={contactInfo.github}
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
                                    href={contactInfo.linkedIn}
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
                                    href={contactInfo.whatsapp}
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
                                    href={contactInfo.facebook}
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
                                    href={contactInfo.instagram}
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
                                    href={contactInfo.medium}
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
                                    href={contactInfo.blogger}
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
                                    href={contactInfo.youtube}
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
                                    href={contactInfo.reddit}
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
                                    href={contactInfo.stackOverflow}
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
                                    href={contactInfo.codepen}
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
                                    href={contactInfo.gitlab}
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
