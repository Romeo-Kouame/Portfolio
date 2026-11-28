import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import ThemeContextProvider from './contexts/ThemeContext';
import LanguageContextProvider from './contexts/LanguageContext';

createRoot(document.getElementById('root')).render(
    <ThemeContextProvider>
        <LanguageContextProvider>
            <App />
            <Analytics />
        </LanguageContextProvider>
    </ThemeContextProvider>
);
