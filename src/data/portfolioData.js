export const portfolioData = {
  personalInfo: {
    name: "Avinash Singh",
    role: "Full Stack Developer",
    location: "Based in India",
    availability: "Available for Freelance",
    workPreference: "Work from Anywhere",
    contact: {
      email: "mailto:hello@example.com",
      emailLabel: "hello@example.com",
      linkedin: "https://www.linkedin.com/in/imavinashsingh/",
      github: "https://github.com/iamavinashsingh",
      twitter: "https://x.com/AvinasTweets",
    },
  },

  // Strictly 4 items in Full-Screen Menu: Projects (/projects), Skills, About Me, Contact
  navLinks: [
    {
      label: "Projects",
      href: "/projects",
      marqueeText: "All Projects",
      secondaryText: "Full Stack & AI",
      badge: "01",
      previewImage: "/images/projects/cabzy.webp",
    },
    {
      label: "Skills",
      href: "#skills",
      marqueeText: "Core Capabilities",
      secondaryText: "Frontend to GenAI",
      badge: "02",
      previewImage: "/images/projects/prepace.webp",
    },
    {
      label: "About Me",
      href: "#about",
      marqueeText: "Behind The Code",
      secondaryText: "Detail & Speed",
      badge: "03",
      previewImage: "/images/portrait.webp",
    },
    {
      label: "Contact",
      href: "#contact",
      marqueeText: "Let's Build Together",
      secondaryText: "Open to Work",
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
    portrait: "/images/portrait.webp",
    resumeLink: "#contact",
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
      techStack: ["React", "Node.js", "MongoDB"],
      links: {
        live: "https://cabzy-taxi-service-frontend.onrender.com",
        github: "https://github.com/iamavinashsingh/cabzy",
      },
      image: "/images/projects/cabzy.webp",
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
      techStack: ["React", "Tailwind CSS", "Gemini API"],
      links: {
        live: "https://crypnew.vercel.app",
        github: "https://github.com/iamavinashsingh/prepace",
      },
      image: "/images/projects/prepace.webp",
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
      techStack: ["React", "GSAP", "Framer Motion"],
      links: {
        live: "https://ochi-clone-here.netlify.app/",
        github: "https://github.com/iamavinashsingh/ochi",
      },
      image: "/images/projects/ochi.webp",
      video: null,
    },
  ],
};
