export const portfolioData = {
  personalInfo: {
    name: "Avinash Singh",
    role: "Full Stack Developer",
    location: "Based in India",
    coordinates: "26.45° N, 80.33° E",
    availability: "Open to Full-Time Roles",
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
      previewImage: "/images/projects/village-sanctuary.jpg",
      marqueeItems: [
        {
          text: "Village Sanctuary",
          image: "/images/projects/village-sanctuary.jpg",
          cover: true,
          monoClass: "grayscale contrast-[1.22]",
        },
        {
          text: "GraphRAG Movie Engine",
          image: "/images/projects/movie-engine.jpg",
          cover: true,
          monoClass: "grayscale contrast-[1.22]",
        },
        {
          text: "AI-Smart City",
          image: "/images/projects/ai-smart-city.jpg",
          cover: true,
          monoClass: "grayscale contrast-[1.22]",
        },
      ],
    },
    {
      label: "Skills",
      href: "#skills",
      marqueeText: "Core Capabilities",
      secondaryText: "Frontend to GenAI",
      badge: "02",
      previewImage: "/images/projects/ochi.png",
      marqueeItems: [
        {
          text: "Frontend",
          image: "/images/menu/react.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale brightness-0",
        },
        {
          text: "Backend",
          image: "/images/menu/nodejs.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale contrast-[1.35] brightness-[0.82]",
        },
        {
          text: "DevOps",
          image: "/images/menu/docker.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale contrast-[1.35] brightness-[0.82]",
        },
        {
          text: "GenAI",
          image: "/images/menu/gemini.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale brightness-0",
        },
        {
          text: "System Design",
          image: "/images/menu/system-design.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale contrast-[1.35] brightness-[0.82]",
        },
      ],
    },
    {
      label: "About Me",
      href: "/about",
      marqueeText: "Behind The Code",
      secondaryText: "Scroll Story",
      badge: "03",
      previewImage: "/images/avinash-stencil.png",
    },
    {
      label: "Contact",
      href: "/contact",
      marqueeText: "Direct Sheet",
      secondaryText: "Get In Touch",
      badge: "04",
      previewImage: null,
      marqueeItems: [
        {
          text: "Twitter / X",
          image: "/images/menu/x.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale brightness-0",
        },
        {
          text: "GitHub",
          image: "/images/menu/github.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale brightness-0",
        },
        {
          text: "Email",
          image: "/images/menu/gmail.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale brightness-0",
        },
        {
          text: "LinkedIn",
          image: "/images/menu/linkedin.svg",
          cover: false,
          pillBg: "#ffffff",
          monoClass: "grayscale contrast-[1.35] brightness-[0.78]",
        },
      ],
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
    portrait: "/images/avinash-stencil.png",
    resumeLink: "/Resume_Avinash_Singh_FullStack.pdf",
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
      id: "proj-village-sanctuary",
      featured: true,
      title: "Village Sanctuary",
      year: "2026",
      category: "Open Source",
      tagline: "Live Pixel-Art Android TV Screensaver · CleanYourTV PR #5217",
      description:
        "Standalone Android TV DreamService screensaver and Home module card contributed via open PR #5217 to CleanYourTV (66.9k★). Renders a handcrafted 320×180 Indian countryside pixel-art scene at 30 fps with zero per-frame allocations, real sunrise/sunset lighting, and Open-Meteo weather sync.",
      challenge:
        "Running a rich animated pixel-art landscape with dynamic lighting, clouds, rain ripples, lightning, and wind physics smoothly on legacy 1 GB RAM Android TVs without GC pauses or background overhead.",
      stackDecision:
        "Engineered a zero-allocation 320×180 Java Canvas renderer with nearest-neighbor scaling (setFilterBitmap(false)), keyless 35-minute Open-Meteo sync cached in SharedPreferences with seasonal offline fallback, and D-pad preview controls.",
      outcome:
        "Profiled on a Xiaomi Mi TV 4A (Android TV 9, Mali-450, 991 MB RAM) at 30.0 fps (~18.6–20.6 ms/frame, ~10.3 MB PSS), 0 frames rendered when backgrounded, and 7/7 passing unit tests across +4,087 lines in 33 files.",
      techStack: ["Java", "Android TV", "Pixel Art", "Open-Meteo"],
      links: {
        live: null,
        github:
          "https://github.com/iamavinashsingh/cleanyourtv/tree/feat/village-sanctuary-addon",
        pr: "https://github.com/Gathin23/cleanyourtv/pull/5217",
      },
      image: "/images/projects/village-sanctuary.jpg",
      video: null,
    },
    {
      id: "proj-movie-engine",
      featured: true,
      title: "GraphRAG Movie Engine",
      year: "2026",
      category: "GenAI / RAG",
      tagline: "Hybrid Neo4j + Pinecone Knowledge Engine",
      description:
        "Hybrid GraphRAG movie knowledge engine combining Neo4j relational graphs with Pinecone vector search. An LLM query classifier routes factual, semantic similarity, and descriptive entity queries to reduce hallucinations.",
      challenge:
        "Standard vector-only RAG fails on multi-hop relational queries, counts, and entity summaries while blurring fuzzy vibe searches with exact factual lookups.",
      stackDecision:
        "Paired Next.js and LangChain.js with dual memories: Neo4j backed by JSON-planned safe Cypher templates for factual queries, and Pinecone with 1024-dim Hugging Face embeddings (mxbai-embed-large-v1) plus LLM semantic re-ranking.",
      outcome:
        "Deployed a live hybrid retrieval pipeline on Vercel that routes factual, similarity, and descriptive entity questions cleanly with modular ingestion scripts.",
      techStack: ["Next.js", "LangChain", "Neo4j", "Pinecone", "GraphRAG"],
      links: {
        live: "https://movie-recommendation-gray.vercel.app",
        github: "https://github.com/iamavinashsingh/movie-recommendation",
      },
      image: "/images/projects/movie-engine.jpg",
      video: null,
    },
    {
      id: "proj-ai-smart-city",
      featured: true,
      title: "AI-Smart City",
      year: "2026",
      category: "Computer Vision",
      tagline: "Crowdsourced Pothole Detection & Municipal Heatmap",
      description:
        "Edge-to-cloud road degradation platform powered by YOLOv12 computer vision. Citizens capture road hazards with GPS coordinates, triggering bounding-box detection, severity scoring, and a live municipal heatmap.",
      challenge:
        "Cities discover potholes reactively through manual surveys without centralized GPS coordinates or severity rankings to prioritize road repairs.",
      stackDecision:
        "Decoupled a React 19 + Vite + Leaflet scan and admin dashboard from a FastAPI backend running Ultralytics YOLOv12 inference, OpenCV overlays, Cloudinary compression, and MongoDB Atlas geospatial storage.",
      outcome:
        "Shipped an end-to-end citizen scan flow and municipal command center classifying Critical-to-Low road hazards on an interactive city heatmap.",
      techStack: ["React", "FastAPI", "YOLOv12", "MongoDB"],
      links: {
        live: "https://ai-smart-city-sigma.vercel.app",
        github: "https://github.com/iamavinashsingh/ai-smart-city",
      },
      image: "/images/projects/ai-smart-city.jpg",
      video: null,
    },
    {
      id: "proj-cabzy",
      featured: false,
      title: "CABZY",
      year: "2025",
      category: "Full Stack",
      tagline: "Full-Stack Ride-Hailing Platform (MERN)",
      description:
        "Pre-AI full-stack MERN taxi booking platform connecting riders and captains with dual JWT authentication, WebSocket ride matching, HERE Maps integration, distance-based pricing, and trip history.",
      challenge:
        "Coordinating separate rider and captain auth, real-time ride dispatch states, and live map routes over WebSockets without race conditions or state drift.",
      stackDecision:
        "Separated Frontend and Backend services using React, Node.js, Express, MongoDB, WebSockets, JWT authentication, and HERE Maps API.",
      outcome:
        "Delivered a complete rider/captain booking and trip history flow deployed on Render with a walkthrough demo video and test credentials.",
      techStack: ["React", "Node.js", "MongoDB", "WebSockets"],
      links: {
        live: "https://cabzy-taxi-service-frontend.onrender.com",
        github: "https://github.com/iamavinashsingh/CABZY-Taxi-Service",
        demo: "https://drive.google.com/file/d/1amAReByLrouy9o7CT8Ag38IDiLieICEL/view?usp=sharing",
      },
      image: "/images/projects/cabzy.jpg",
      video: null,
    },
    {
      id: "proj-placement-predictor",
      featured: false,
      title: "Placement Predictor",
      year: "2026",
      category: "Systems / C++",
      tagline: "From-Scratch C++17 Neural Network",
      description:
        "Neural network built from scratch in modern C++17 classifying students into 10 placement tiers from DSA, Projects, IQ, CGPA, and Attendance — showcasing multi-threaded training and parameter-server distribution.",
      challenge:
        "Implementing forward/backward propagation, normalization, memory safety, checkpointing, and parallel SGD from scratch without PyTorch or TensorFlow.",
      stackDecision:
        "Designed a modular C++17 OOP engine supporting local multi-threaded mini-batch SGD and a --distributed Parameter Server mode across worker threads with binary weight/scaler serialization.",
      outcome:
        "Translated ML mathematics directly into cache-conscious, fault-tolerant C++ systems code with CLI training and inference workflows.",
      techStack: ["C++17", "System Design", "Multithreading"],
      links: {
        live: null,
        github: "https://github.com/iamavinashsingh/placement_predictor",
      },
      image: null,
      video: null,
    },
    {
      id: "proj-spylt",
      featured: false,
      title: "Spylt",
      year: "2026",
      category: "Frontend",
      tagline: "Awwwards-Style GSAP Motion Showcase",
      description:
        "Interactive single-page motion showcase built with React 19, Tailwind CSS v4, and GSAP ScrollTrigger — exploring parallax depth, clip-path reveals, pinned video sections, and staggered typography.",
      challenge:
        "Synchronizing pinned sections, scroll-driven clip-path reveals, and staggered text timelines smoothly across desktop and mobile viewports.",
      stackDecision:
        "Built on React 19, Vite, and Tailwind CSS v4 driven by GPU-friendly GSAP timelines and ScrollTrigger pinning.",
      outcome:
        "Delivered a responsive, high-fluidity scroll choreography showcase deployed live on Vercel.",
      techStack: ["React", "Tailwind CSS", "GSAP"],
      links: {
        live: "https://spylt-frontend.vercel.app",
        github: "https://github.com/iamavinashsingh/spylt-frontend",
      },
      image: "/images/projects/spylt.jpg",
      video: null,
    },
    {
      id: "proj-ochi",
      featured: false,
      title: "Ochi",
      year: "2025",
      category: "Frontend",
      tagline: "Interactive Agency Frontend Clone",
      description:
        "Interactive frontend clone of the Ochi Design agency site featuring trigonometry-driven cursor-tracking eyes, infinite marquees, hover typography transitions, and Locomotive Scroll parallax.",
      challenge:
        "Keeping smooth scroll physics, real-time cursor trigonometry, and layered section transitions responsive and fluid across screen sizes.",
      stackDecision:
        "Paired React 18, Vite, and Tailwind CSS with Framer Motion 10 and Locomotive Scroll 5.",
      outcome:
        "Delivered crisp 60fps agency-style frontend motion deployed live on Netlify.",
      techStack: ["React", "Tailwind CSS", "Framer Motion"],
      links: {
        live: "https://ochi-clone-here.netlify.app/",
        github: "https://github.com/iamavinashsingh/Ochi-Clone",
      },
      image: "/images/projects/ochi.png",
      video: null,
    },
  ],
};
