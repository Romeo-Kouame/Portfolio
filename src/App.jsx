import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';

import Main from './pages/Main/Main'

import './App.css'

// The admin (with its template fonts and Material-UI) loads only when opened.
const AdminPage = lazy(() => import('./pages/Admin/AdminPage'))
// The printable résumé, on paper: no water, no motion.
const CvPage = lazy(() => import('./pages/Cv/CvPage'))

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
        <Suspense fallback={null}>
          <Switch>
            <Route path="/admin" component={AdminPage} />
            <Route path="/cv" exact component={CvPage} />
            {/* Old addresses still shared in CVs and messages. */}
            <Redirect exact from="/projects" to="/projets" />
            <Redirect exact from="/stack" to="/parcours#competences" />
            <Redirect exact from="/reseaux" to="/contact#reseaux" />
            <Route path="/" component={Main} />
          </Switch>
        </Suspense>
      </Router>
    </div>
  );
}

export default App;
