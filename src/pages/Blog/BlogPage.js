import React, { useContext, useState } from 'react'
import { Helmet } from 'react-helmet'
import { Link } from 'react-router-dom'
import { makeStyles } from '@material-ui/core/styles';
import { AiOutlineArrowLeft } from "react-icons/ai";

import './BlogPage.css'
import { SingleBlog } from '../../components'
import { ThemeContext } from '../../contexts/ThemeContext';
import { blogData } from '../../data/blogData'
import { headerData } from '../../data/headerData'

function BlogPage() {

    const [search, setSearch] = useState('')
    const { theme } = useContext(ThemeContext);

    const filteredArticles = blogData.filter((blog) => {
        const content = blog.title + blog.description + blog.date
        return content.toLowerCase().includes(search.toLowerCase())
    })

    const useStyles = makeStyles((t) => ({
        search : {
            color: theme.tertiary, 
            width: '100%',
            maxWidth: '460px',
            height: '2.75rem',
            outline: 'none',
            border: `1px solid ${theme.primary30}`,
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem 1rem',
            fontFamily: "var(--font-body)",
            fontWeight: 400,
            fontSize: '0.9rem',  
            backgroundColor: theme.secondary70, 
            transition: 'border-color 200ms ease',
            "&:focus": {
                borderColor: theme.primary,
            },
            "&::placeholder": {
                color: theme.tertiary80, 
                opacity: 0.6,
            },
        },
        home: {
            color: theme.tertiary,
            position: 'absolute',
            top: 25,
            left: 25,
            width: '40px',
            height: '40px',
            padding: '8px',
            borderRadius: 'var(--radius-sm)',
            border: `1px solid ${theme.primary30}`,
            backgroundColor: theme.secondary70,
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            "&:hover": {
                borderColor: theme.primary50,
                color: theme.primary,
                transform: 'translateX(-2px)',
            },
            [t.breakpoints.down('sm')]: {
                top: 15,
                left: 15,
            },
        },
    }));

    const classes = useStyles();

    return (
        <div className="blogPage" style={{backgroundColor: theme.secondary}}>
            <Helmet>
                <title>{headerData.name} | Blog</title>
            </Helmet>
            <div className="blogPage--header" style={{backgroundColor: theme.secondary, borderBottomColor: theme.primary30}}>
                <Link to="/">
                    <AiOutlineArrowLeft className={classes.home} aria-label="Retour" />
                </Link>
                <span className="blogPage--eyebrow" style={{ color: theme.tertiary }}>{`// articles`}</span>
                <h1 style={{color: theme.primary}}>Blog</h1>
            </div>
            <div className="blogPage--container">
                <div className="blog--search">
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un article..." className={classes.search}/>
                </div>
                <div className="blogs--container">
                    <div className="blog-grid">
                        {filteredArticles.reverse().map(blog => (
                            <SingleBlog 
                                theme={theme}
                                title={blog.title}
                                desc={blog.description}
                                date={blog.date}
                                image={blog.image}
                                url={blog.url}
                                key={blog.id}
                                id={blog.id}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default BlogPage
