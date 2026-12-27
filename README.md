# Avinash Singh — Portfolio

**Full Stack Developer & GenAI Builder**  
Civil Engineering graduate, HBTU Kanpur (2022–2026 · CGPA 7.8) · Unstop Rank #1 · Blink Tech Intern (Jun–Nov 2025) · Gruner Renewable Energies (Jun 2026–Present)

Interactive monochrome portfolio built with **React 19**, **Vite 7**, **Tailwind CSS v4**, **GSAP 3**, **Lenis**, and **React Router 7**.

## Routes

- `/` — Home (Hero, Velocity Marquee, Top 3 Selected Works, Interactive Skills Blades, Experience Timeline, About)
- `/projects` — All 7 curated projects with category filters (Village Sanctuary, GraphRAG Movie Engine, AI-Smart City, CABZY, Placement Predictor, Spylt, Ochi)
- `/projects/:id` — Case study detail view with challenge, stack decision, and outcome breakdown
- `/about` — Locked `100dvh` scroll-driven cinema story monograph (Civil → Intel Core 2 Duo → Unstop #1 → Blink Tech → Gruner → SDE return)
- `/contact` — Direct inquiry sheet with resume download and clipboard brief fallback
- `/lab` — Opt-in Orbit Lab Easter egg (monochrome Space Arena canvas)

## Tech Stack

- **UI & Routing:** React 19, React Router 7, Tailwind CSS v4
- **Typography:** Oswald (display & brand mark), General Sans (self-hosted variable sans), System Monospace
- **Motion & Audio:** GSAP (`ScrollTrigger`), Lenis smooth scrolling, procedural Web Audio SFX
- **Build & Deploy:** Vite 7 (manual vendor chunks), ESLint 9, SPA rewrites (`vercel.json` & `public/_redirects`)

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Checks

```bash
npm run lint
npm run build
npm run preview
```

## Optional Contact Form Endpoint

The `/contact` brief form supports any JSON-accepting form backend (e.g., Formspree or Web3Forms) via an environment variable. Without it, submissions copy the formatted brief to the clipboard and prepare a mail draft cleanly.

```bash
VITE_CONTACT_FORM_ENDPOINT=https://formspree.io/f/your-id
```

## Project Structure

```text
public/
├── font/                              # Self-hosted General Sans variable WOFF2
├── images/
│   ├── comic/                         # Optimized monochrome story plates & insets
│   ├── projects/                      # Project screenshots (Village Sanctuary, Movie Engine, AI-Smart City, CABZY, Spylt, Ochi)
│   ├── avinash-stencil.png
│   └── portrait.jpg
├── Resume_Avinash_Singh_FullStack.pdf
├── _redirects                         # Netlify SPA fallback
├── favicon.png
├── favicon-light.png
└── og-image.png

src/
├── components/
│   ├── about/                         # CinemaStoryStage.jsx, SceneAtmosphereCanvas.jsx
│   ├── common/                        # Button, CommandPalette, Footer, Preloader, Navbar/
│   ├── contact/                       # SpaceArenaCanvas.jsx
│   ├── home/                          # Hero, ProjectList, Skills, Timeline, About
│   ├── layout/                        # Layout.jsx
│   └── ui/                            # Icon, CustomCursor, KineticHeadline, RipplePreviewCanvas, etc.
├── context/                           # AppStateContext, MenuContext, TransitionContext
├── data/                              # portfolioData.js, storyData.js
├── hooks/                             # useLenis.js, useTabTitle.js, useTime.js
├── pages/                             # Home, ProjectsPage, ProjectDetailsPage, AboutPage, ContactPage, LabPage, NotFoundPage
├── styles/                            # index.css, components.css, fonts.css
└── utils/                             # animations.js, asEmblem.js, sound.js, spotlight.js, stairTransition.js
```
