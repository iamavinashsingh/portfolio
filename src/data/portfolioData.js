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

  // Strictly 4 items in Full-Screen Menu: Projects (/projects), Skills (#skills), About Me (/about), Contact (/contact)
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
      href: "/about",
      marqueeText: "Behind The Code",
      secondaryText: "Scroll Story",
      badge: "03",
      previewImage: "/images/portrait.jpg",
    },
    {
      label: "Contact",
      href: "/contact",
      marqueeText: "Direct Sheet",
      secondaryText: "Get In Touch",
      badge: "04",
      previewImage: null,
    },
  ],

  marqueeItems: [
    "Full Stack Engineering",
    "GenAI Systems",
    "Interactive Interfaces",
    "Based in India",
    "React · Node.js · LangChain",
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
      "I'm Avinash, a Civil Engineering graduate from HBTU Kanpur (2022–2026) turned Full Stack & GenAI engineer. From learning MERN on a 3 GB Core 2 Duo to reaching Unstop Rank #1, I focus on turning constrained problems into fast, reliable software.",
      "Across React, Next.js, Node.js, and Gemini/LangChain pipelines, I pair real-world plant automation discipline from Gruner Renewable Energies with clean, maintainable architecture.",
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
      role: "Plant Billing & Automation",
      company: "Gruner Renewable Energies",
      description:
        "Joined June 1, 2026 (Noida, onsite). Owned cross-discipline whole-plant billing across Mechanical, Electrical, Civil, and IT using Excel and Copilot automation.",
      highlights: [
        "Maintained 100% billing accuracy across Mechanical, Electrical, Civil, and IT workstreams.",
        "Cut estimation turnaround time by 20% and reduced manual entry errors by 25% through automated templates.",
      ],
    },
    {
      id: "exp-2",
      year: "2025",
      role: "AI & Full-Stack Intern",
      company: "Blink Tech",
      description:
        "Paid internship (Jun–Nov 2025). Integrated technical features into production web apps and optimized GenAI prompts to cut operational token costs.",
      highlights: [
        "Engineered prompt optimization workflows lowering token overhead across GenAI features.",
        "Shipped responsive full-stack web features integrating LLM outputs cleanly into core UX.",
      ],
    },
    {
      id: "exp-3",
      year: "2025",
      role: "NHAI Finalist · Unstop #1",
      company: "Road Safety Hackathon",
      description:
        "Ranked Top 200 finalist in the NHAI Road Safety Hackathon building AI-driven automated infrastructure triage, alongside reaching Rank #1 on Unstop.",
      highlights: [
        "Top 200 nationwide finalist developing AI-assisted road hazard detection prototypes.",
        "Earned Rank #1 on Unstop through consistent problem solving and full-stack engineering.",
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
