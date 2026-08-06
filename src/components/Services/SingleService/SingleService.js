import React,{useContext} from 'react';
import Fade from 'react-reveal/Fade';
import { BsGearFill } from 'react-icons/bs';

import { ThemeContext } from '../../../contexts/ThemeContext';

import './SingleService.css'


function SingleService({id, title, icon, iconUrl}) {

    const { theme } = useContext(ThemeContext);
    return (
        <Fade bottom>
            <div key={id} className="single-service" style={{backgroundColor:theme.primary400}}>
                <div className="service-content"  style={{color:theme.tertiary}}>
                    {iconUrl ? (
                        <img src={iconUrl} alt="" className="service-icon-img" />
                    ) : (
                        <i className="service-icon">{icon || <BsGearFill />}</i>
                    )}
                    <h4  style={{color:theme.tertiary}}>{title}</h4>
                </div>
            </div>
        </Fade>
    )
}

export default SingleService
