import React, { useContext } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { motion } from 'framer-motion';

import { ThemeContext } from '../../contexts/ThemeContext';

import { AiOutlineFolder } from "react-icons/ai";

import './Achievement.css'

function AchievementCard({id, title, details, date, field, image}) {

    const { theme } = useContext(ThemeContext);

    const useStyles = makeStyles((t) => ({
        achievementCard : {
            backgroundColor: theme.secondary70,
            borderColor: theme.primary30,
            "&:hover": {
                borderColor: theme.primary50,
            },
        },
    }));

    const classes = useStyles();
    return (
        <motion.div
            key={id}
            className={`achievement-card ${classes.achievementCard}`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6, boxShadow: `0 12px 32px ${theme.primary30}` }}
        >
            <div className="achievecard-content">
                <div className="achievecard-details1">
                    <h2 style={{color: theme.tertiary}}>{title}</h2>
                    <p style={{color: theme.tertiary80}}>{details}</p>
                </div>
                <div className="achievecard-details2" style={{color: theme.primary}}>
                    <h5>{date}</h5>
                    <div className="achievecard-field">
                        <AiOutlineFolder />
                        <h5>{field}</h5>
                    </div>   
                </div>
            </div> 
            <div className="achievecard-imgcontainer">
                <img src={image} alt="" />
            </div>
        </motion.div>
    )
}

export default AchievementCard
