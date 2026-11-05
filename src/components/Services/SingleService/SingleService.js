import React,{useContext} from 'react';
import { motion } from 'framer-motion';
import { BsGearFill } from 'react-icons/bs';

import { ThemeContext } from '../../../contexts/ThemeContext';

import './SingleService.css'


function SingleService({id, title, icon, iconUrl}) {

    const { theme } = useContext(ThemeContext);
    return (
        <motion.div
            key={id}
            className="single-service"
            style={{
                backgroundColor: theme.secondary70,
                borderColor: theme.primary30,
                color: theme.tertiary,
            }}
            whileHover={{ y: -8, scale: 1.05, borderColor: theme.primary, boxShadow: `0 12px 32px ${theme.primary30}` }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className="service-content" style={{color: theme.tertiary}}>
                {iconUrl ? (
                    <img src={iconUrl} alt="" className="service-icon-img" />
                ) : (
                    <i className="service-icon">{icon || <BsGearFill />}</i>
                )}
                <h4 style={{color: theme.tertiary}}>{title}</h4>
            </div>
        </motion.div>
    )
}

export default SingleService
