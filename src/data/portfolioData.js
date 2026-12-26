export const portfolioData = {
  personalInfo: {
    name: "Avinash Singh",
    role: "Full Stack Developer",
    location: "Based in India",
    coordinates: "26.45° N, 80.33° E",
    availability: "Available for Freelance",
    workPreference: "Work from Anywhere",
    contact: {
      email: "mailto:imavinashsingh2@gmail.com",
      emailLabel: "imavinashsingh2@gmail.com",
      linkedin: "https://www.linkedin.com/in/imavinashsingh/",
      github: "https://github.com/iamavinashsingh",
      twitter: "https://x.com/AvinasTweets",
    },
  },

  // Strictly 4 items in Full-Screen Menu: Projects (/projects), Skills (#skills), About Me (#about), Contact (/contact)
  navLinks: [
    {
      label: "Projects",
      href: "/projects",
      marqueeText: "All Projects",
      secondaryText: "Full Stack & AI",
      badge: "01",
      previewImage: "/images/projects/cabzy.jpg",
    },
    {
      label: "Skills",
      href: "#skills",
      marqueeText: "Core Capabilities",
      secondaryText: "Frontend to GenAI",
      badge: "02",
      previewImage: "/images/projects/crypnew.jpg",
    },
    {
      label: "About Me",
      href: "#about",
      marqueeText: "Behind The Code",
      secondaryText: "Detail & Speed",
      badge: "03",
      previewImage: "/images/portrait.jpg",
    },
    {
      label: "Contact",
      href: "/contact",
      marqueeText: "Interactive Space",
      secondaryText: "Launch Signal",
      badge: "04",
      previewImage: null,
    },
  ],

  marqueeItems: [
    "Full Stack Engineering",
    "GenAI Systems",
    "Interactive Interfaces",
    "Based in India",
    "Available for Freelance",
  ],

  about: {
    displayHeading: {
      line1: "Obsessed with",
      highlight1: "detail",
      connector: "&",
      line2: "driven by",
      highlight2: "performance",
    },
    engineerParagraphs: [
      "I'm Avinash, a final-year CS & engineering builder at HBTU who bridges design precision with scalable full-stack architecture. I love turning complex problems into fast, tactile digital products.",
      "Across MERN stacks, Next.js interfaces, and Gemini/LangChain GenAI pipelines, my focus is simple: write clean software that performs effortlessly and feels inevitable.",
    ],
    offClockParagraphs: [
      "When I step away from the terminal, you'll usually find me immersed in story-driven video games, analyzing cricket matches, or out on the field chasing a good game.",
      "My philosophy off-screen carries straight back into code: keep interfaces sharp, stay curious, and build experiences that genuinely bring joy to the people using them.",
    ],
    portrait: "/images/portrait.jpg",
    resumeLink: "/contact",
  },

  skills: [
    {
      category: "Frontend",
      icon: "ri-code-s-slash-line",
      technologies: ["React", "Next.js", "Tailwind CSS", "GSAP", "Redux"],
    },
    {
      category: "Backend",
      icon: "ri-server-line",
      technologies: ["Node.js", "Express", "MongoDB", "Firebase", "PostgreSQL"],
    },
    {
      category: "Gen AI",
      icon: "ri-brain-line",
      technologies: ["RAG", "LangChain", "Gemini API", "System Design"],
    },
    {
      category: "DevOps",
      icon: "ri-cloud-line",
      technologies: ["AWS", "Docker", "CI/CD", "Git", "Vercel"],
    },
  ],

  experience: [
    {
      id: "exp-1",
      year: "2026",
      role: "AI Intern",
      company: "Blink Tech",
      description:
        "Integrated technical features into web applications and optimized GenAI prompts to significantly reduce operational costs.",
      highlights: [
        "Engineered prompt optimization workflows lowering token overhead across production GenAI features.",
        "Shipped responsive full-stack web features integrating LLM outputs cleanly into core UX.",
      ],
    },
    {
      id: "exp-2",
      year: "2025",
      role: "Hackathon Winner",
      company: "NHAI Road Safety",
      description:
        "Ranked in the top 200 out of 40,000+ participants, developing AI-driven solutions for automated infrastructure and road maintenance.",
      highlights: [
        "Top 0.5% finalist nationwide out of 40,000+ competing engineering teams.",
        "Built computer-vision and AI triage prototypes for automated road hazard detection.",
      ],
    },
  ],

  projects: [
    {
      id: "proj-1",
      title: "CABZY",
      year: "2025",
      category: "Full Stack",
      tagline: "A Taxi Service Platform",
      description:
        "Full-stack ride-hailing web application handling live booking flows, fare calculation, driver dispatching, and route status updates.",
      challenge:
        "Coordinating real-time passenger ride requests, fare calculation, and driver dispatch states cleanly without race conditions or sluggish booking UI.",
      stackDecision:
        "Paired React state transitions with a Node.js + Express API backed by MongoDB geospatial and ride-status schemas for predictable state updates.",
      outcome:
        "Delivered an end-to-end ride booking experience with live dispatch status, instant route pricing, and clean mobile-first responsiveness.",
      techStack: ["React", "Node.js", "MongoDB"],
      links: {
        live: "https://cabzy-taxi-service-frontend.onrender.com",
        github: "https://github.com/iamavinashsingh/cabzy",
      },
      image: "/images/projects/cabzy.jpg",
      video: null,
    },
    {
      id: "proj-2",
      title: "PrepAce",
      year: "2025",
      category: "AI Platform",
      tagline: "An AI-based Interview Platform",
      description:
        "Interactive AI interview simulation platform powered by Gemini, generating role-specific prompts and structured feedback in real time.",
      challenge:
        "Turning open-ended LLM interview conversations into structured, low-latency mock sessions with actionable candidate evaluation.",
      stackDecision:
        "Built modular Gemini API prompt pipelines with structured JSON scoring paired with a calm, distraction-free React + Tailwind CSS interface.",
      outcome:
        "Enabled candidates to practice tailored technical & behavioral interviews with instant strengths, gaps, and follow-up question loops.",
      techStack: ["React", "Tailwind CSS", "Gemini API"],
      links: {
        live: "https://crypnew.vercel.app",
        github: "https://github.com/iamavinashsingh/prepace",
      },
      image: "/images/projects/crypnew.jpg",
      video: null,
    },
    {
      id: "proj-3",
      title: "Ochi",
      year: "2024",
      category: "Interactive UI",
      tagline: "Ochi Design Clone",
      description:
        "High-craft interactive frontend showcase recreating kinetic typography, eye-tracking visuals, and smooth scroll choreography.",
      challenge:
        "Synchronizing smooth scroll physics, playful eye-tracking vectors, and layered section transitions at a locked 60fps across screen sizes.",
      stackDecision:
        "Orchestrated GSAP scroll choreography alongside Framer Motion transitions inside a tightly optimized React + Tailwind component system.",
      outcome:
        "Achieved ultra-fluid interactive motion with responsive cursor tracking, rhythmic marquee pacing, and sharp editorial typography.",
      techStack: ["React", "GSAP", "Framer Motion"],
      links: {
        live: "https://ochi-clone-here.netlify.app/",
        github: "https://github.com/iamavinashsingh/ochi",
      },
      image: "/images/projects/ochi.png",
      video: null,
    },
  ],
};
