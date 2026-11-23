import React, { useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';

import { Main, ProjectPage, AdminPage } from './pages'
import { BackToTop } from './components'
import ScrollToTop from './utils/ScrollToTop'

import './App.css'

function App() {

  useEffect(() => {
    // Dedup to ~1 visit per browser per day (localStorage flag), so reloads
    // and internal navigation don't inflate the count shown in the admin.
    const today = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('portfolio-last-visit') === today) return;
    fetch('/api/visit', { method: 'POST' })
      .then(() => localStorage.setItem('portfolio-last-visit', today))
      .catch(() => {});
  }, []);

  return (
    <div className="app">
      <Router>
        <ScrollToTop/>
        <Switch>
          <Route path="/" exact component={Main} />
          <Route path="/projects" exact component={ProjectPage} />
          <Route path="/admin" component={AdminPage} />

          <Redirect to="/" />
        </Switch>
        {/* The home page has its own section index; the button stays on the projects list. */}
        <Route path="/projects" exact component={BackToTop} />
      </Router>
    </div>
  );
}

export default App;
