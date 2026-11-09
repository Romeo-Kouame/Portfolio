import React, { useContext } from 'react';
import Fade from 'react-reveal/Fade';
import { BsGearFill } from 'react-icons/bs';
import { FiArrowUpRight } from 'react-icons/fi';

import { ThemeContext } from '../../../contexts/ThemeContext';
import './SingleService.css';

function SingleService({ title, description, icon, iconUrl, index = 0 }) {
    const { theme } = useContext(ThemeContext);

    return (
        <Fade bottom delay={index * 90}>
            <article
                className="single-service"
                style={{
                    '--service-accent': theme.primary,
                    '--service-card': theme.type === 'dark' ? '#111C2D' : '#FFFFFF',
                    '--service-text': theme.tertiary,
                    '--service-muted': theme.tertiary70,
                }}
            >
                <span className="service-index">0{index + 1}</span>
                <div className="service-icon-wrap" aria-hidden="true">
                    {iconUrl ? (
                        <img src={iconUrl} alt="" className="service-icon-img" />
                    ) : (
                        <i className="service-icon">{icon || <BsGearFill />}</i>
                    )}
                </div>
                <div className="service-content">
                    <h4>{title}</h4>
                    {description && <p>{description}</p>}
                </div>
                <FiArrowUpRight className="service-arrow" aria-hidden="true" />
            </article>
        </Fade>
    );
}

export default SingleService;
