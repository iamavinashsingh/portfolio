# Avinash Singh — Portfolio

**Full Stack Developer & GenAI Builder**  
Civil Engineering graduate, HBTU Kanpur (2022–2026 · CGPA 7.8) · Unstop Rank #1 · Blink Tech Intern (Jun–Nov 2025) · Gruner Renewable Energies (Jun 2026–Present)

Interactive monochrome portfolio built with **React 19**, **Vite 7**, **Tailwind CSS v4**, **GSAP 3**, **Lenis**, and **React Router 7**.

## Routes

- `/` — Home (Hero, Velocity Marquee, Selected Works, Interactive Skills Blades, Experience Timeline, About)
- `/projects` — Projects Archive with category filters
- `/projects/:id` — Case study detail view
- `/about` — Scroll-driven monochrome journey monograph (Civil → Intel Core 2 Duo → Unstop #1 → Blink Tech → Gruner → SDE return)
- `/contact` — Serene Architectural Transmission Sheet
- `/lab` — Opt-in Orbit Lab Easter egg (monochrome Space Arena canvas)

## Tech Stack

- **UI & Routing:** React 19, React Router 7, Tailwind CSS v4
- **Typography:** Oswald (display), General Sans (self-hosted variable sans), System Monospace
- **Motion & Scroll:** GSAP (`ScrollTrigger`), Lenis smooth scrolling
- **Build & Lint:** Vite 7 (manual vendor chunks), ESLint 9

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
├── font/                  # Self-hosted General Sans variable WOFF2
├── images/
│   ├── comic/             # Optimized monochrome story plates & insets
│   ├── projects/          # Project preview visuals
│   └── portrait.jpg
├── avi-icon-dark.webp
├── avi-icon-light.webp
└── og-image.png

src/
├── components/
│   ├── about/             # ComicScrollExperience.jsx
│   ├── common/            # Button, CommandPalette, Footer, Preloader, Navbar/
│   ├── contact/           # SpaceArenaCanvas.jsx
│   ├── home/              # Hero, ProjectList, Skills, Timeline, About
│   ├── layout/            # Layout.jsx
│   └── ui/                # Icon, CustomCursor, KineticHeadline, MarqueeRibbon, etc.
├── context/               # AppStateContext, MenuContext, TransitionContext
├── data/                  # portfolioData.js, storyData.js
├── hooks/                 # useLenis.js, useTabTitle.js, useTime.js
├── pages/                 # Home, ProjectsPage, ProjectDetailsPage, AboutPage, ContactPage, NotFoundPage
├── styles/                # index.css, components.css, fonts.css
└── utils/                 # animations.js, sound.js, stairTransition.js
```
