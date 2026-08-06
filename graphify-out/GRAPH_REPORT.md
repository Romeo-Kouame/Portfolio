# Graph Report - .  (2026-08-05)

## Corpus Check
- Large corpus: 201 files · ~881,474 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 236 nodes · 352 edges · 16 communities (11 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.74)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- NPM Dependencies
- README Ecosystem & Fonts
- Core Layout Components
- Info Card Components
- Package Config & Scripts
- Blog & App Entry
- Theme Color Palettes
- Romeo Kouame CV/Resume
- PWA Manifest
- Skills Display
- Favicon Icon
- Code of Conduct
- Contributing Guidelines
- Profile Photo
- Favicon512 Icon
- Placeholder Illustration

## God Nodes (most connected - your core abstractions)
1. `Developer Portfolio (project)` - 38 edges
2. `ThemeContext` - 22 edges
3. `Romeo Kouame` - 13 edges
4. `headerData` - 7 edges
5. `scripts` - 5 edges
6. `production` - 4 edges
7. `development` - 4 edges
8. `extends` - 3 edges
9. `browserslist` - 3 edges
10. `SingleBlog()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Portfolio Personnel - Developpeur` --semantically_similar_to--> `Developer Portfolio (project)`  [INFERRED] [semantically similar]
  Mes_infos/CV_Romeo_Kouame.pdf → README.md
- `Developer Portfolio (project)` --references--> `resume.pdf (blank Education/Skills/Interests template)`  [EXTRACTED]
  README.md → src/assets/pdf/resume.pdf
- `Developer Portfolio (project)` --references--> `public/index.html (app HTML shell)`  [EXTRACTED]
  README.md → public/index.html
- `Developer Portfolio (project)` --references--> `public/robots.txt (crawler policy)`  [EXTRACTED]
  README.md → public/robots.txt
- `Skills()` --calls--> `skillsImage()`  [EXTRACTED]
  src/components/Skills/Skills.js → src/utils/skillsImage.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Portfolio Theme Variants** — readme_theme_green, readme_theme_black_white, readme_theme_blue, readme_theme_red, readme_theme_orange, readme_theme_purple, readme_theme_pink, readme_theme_yellow [EXTRACTED 1.00]
- **Deployment Hosting Options** — readme_netlify, readme_firebase, readme_heroku, readme_github_pages [EXTRACTED 1.00]
- **Romeo Kouame Key Projects** — mes_infos_cv_romeo_kouame_doconline, mes_infos_cv_romeo_kouame_portfolio_full_stack_v2, mes_infos_cv_romeo_kouame_site_institutionnel_mission_les_amis_du_christ, mes_infos_cv_romeo_kouame_portfolio_personnel [EXTRACTED 1.00]

## Communities (16 total, 5 thin omitted)

### Community 0 - "NPM Dependencies"
Cohesion: 0.05
Nodes (39): axios, @material-ui/core, @material-ui/icons, dependencies, axios, @material-ui/core, @material-ui/icons, react (+31 more)

### Community 1 - "README Ecosystem & Fonts"
Cohesion: 0.05
Nodes (38): public/index.html (app HTML shell), public/robots.txt (crawler policy), axios, Bestermind (font), Big Shoulders Text (font), Developer Portfolio (project), Firebase, Gayathry S (+30 more)

### Community 2 - "Core Layout Components"
Cohesion: 0.12
Nodes (15): About(), Achievement(), Contacts(), Footer(), Landing(), Navbar(), Projects(), SingleProject() (+7 more)

### Community 3 - "Info Card Components"
Cohesion: 0.13
Nodes (13): AchievementCard(), Education(), EducationCard(), Experience(), ExperienceCard(), Services(), SingleService(), ThemeContext (+5 more)

### Community 4 - "Package Config & Scripts"
Cohesion: 0.09
Nodes (21): browserslist, development, production, eslintConfig, extends, name, private, scripts (+13 more)

### Community 5 - "Blog & App Entry"
Cohesion: 0.14
Nodes (10): App(), BackToTop(), Blog(), SingleBlog(), ThemeContextProvider(), blogData, BlogPage(), Main() (+2 more)

### Community 6 - "Theme Color Palettes"
Cohesion: 0.20
Nodes (16): blueThemeDark, blueThemeLight, bwThemeDark, bwThemeLight, greenThemeDark, greenThemeLight, orangeThemeDark, orangeThemeLight (+8 more)

### Community 7 - "Romeo Kouame CV/Resume"
Cohesion: 0.16
Nodes (14): Baccalaureat, Lycee Moderne G. O. Kone, Katiola (2020), BTS Informatique - Developpement d'Applications, EPCT Bouake (2022), Django / Python (skill), DocOnline - Plateforme de Teleconsultation Medicale, ESATIC, Abidjan, Laravel / PHP (skill), Licence - Developpement d'Applications & Systemes d'Information (2022-2025), LocaConnecte (B2B/B2C platform) (+6 more)

### Community 8 - "PWA Manifest"
Cohesion: 0.25
Nodes (7): background_color, display, icons, name, short_name, start_url, theme_color

### Community 9 - "Skills Display"
Cohesion: 0.53
Nodes (3): Skills(), skillsData, skillsImage()

### Community 10 - "Favicon Icon"
Cohesion: 1.00
Nodes (3): Browser Window Graphic, Favicon Icon (Rocket Launching from Browser Window), Rocket Ship Graphic

## Knowledge Gaps
- **95 isolated node(s):** `name`, `version`, `private`, `@material-ui/core`, `@material-ui/icons` (+90 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `NPM Dependencies` to `Package Config & Scripts`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Why does `Developer Portfolio (project)` connect `README Ecosystem & Fonts` to `Romeo Kouame CV/Resume`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Why does `ThemeContext` connect `Info Card Components` to `Skills Display`, `Core Layout Components`, `Blog & App Entry`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _95 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `NPM Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Should `README Ecosystem & Fonts` be split into smaller, more focused modules?**
  _Cohesion score 0.05263157894736842 - nodes in this community are weakly interconnected._
- **Should `Core Layout Components` be split into smaller, more focused modules?**
  _Cohesion score 0.11895161290322581 - nodes in this community are weakly interconnected._