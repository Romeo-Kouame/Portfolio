import React from 'react';
import { motion } from 'framer-motion';

import placeholder from '../../../assets/png/placeholder.png';
import './SingleBlog.css';

function SingleBlog({ theme, title, desc, date, image, url, id }) {
    return (
        <motion.a
            className="singleBlog"
            key={id}
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{
                backgroundColor: theme.secondary70,
                borderColor: theme.primary30,
            }}
            whileHover={{ borderColor: theme.primary50 }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className="singleBlog--image" style={{ backgroundColor: theme.secondary }}>
                <img src={image ? image : placeholder} alt={title} />
            </div>
            <div className="singleBlog--body">
                <p style={{ color: theme.primary }}>{date}</p>
                <h3 style={{ color: theme.tertiary }}>{title}</h3>
                <h6 style={{ color: theme.tertiary80 }}>{desc}</h6>
            </div>
        </motion.a>
    );
}

export default SingleBlog;
