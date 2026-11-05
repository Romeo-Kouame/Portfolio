import React, { useState, useEffect, useContext } from 'react';
import { FiArrowUp } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

import { ThemeContext } from '../../contexts/ThemeContext';
import './BackToTop.css';

function BackToTop() {
    const [visible, setVisible] = useState(false);
    const { theme } = useContext(ThemeContext);

    useEffect(() => {
        const handleScroll = () => setVisible(window.scrollY > 400);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    className='backToTop'
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 12 }}
                    transition={{ duration: 0.2 }}
                >
                    <button
                        onClick={scrollToTop}
                        aria-label='Retour en haut'
                        style={{
                            borderColor: theme.primary50,
                            color: theme.primary,
                            backgroundColor: theme.primary30,
                        }}
                    >
                        <FiArrowUp style={{ fontSize: '1.2rem' }} />
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default BackToTop;
