export const profile = {
  name: "Joshikaran K",
  shortName: "JoshiKaran",
  role: "Backend + AI Engineer",
  location: "Chennai, India",
  coords: "13.0827° N · 80.2707° E",
  timezone: "Asia/Kolkata",
  email: "joshikarank2002@gmail.com",
  phone: "+91 6383657238",
  github: "https://github.com/Joshikarank",
  linkedin: "https://linkedin.com/in/joshikarank",
  resume: "/Resume_2026_April.pdf",
  tagline:
    "I design scalable backends and AI-first systems — multi-tenant architectures, search infrastructure and LLM workflows that hold up in production.",
  bio: "Backend + AI Engineer specializing in scalable system design and data-driven applications. Experienced in building multi-tenant architectures and high-performance systems. Proficient in Python, JavaScript and TypeScript, with hands-on experience in FastAPI, React and NestJS. I learn fast, use AI-assisted tooling to move quickly, and keep strong ownership of architecture, code quality and data-privacy compliance.",
};

export const stats = [
  { value: 5, suffix: "K+", label: "Daily API calls served" },
  { value: 50, suffix: "K+", label: "Reviews scraped" },
  { value: 60, suffix: "%", label: "Token cost cut · RAG" },
  { value: 95, suffix: "%", label: "Defect-detection accuracy" },
];

export const about =
  "I build the parts of software nobody sees but everybody feels — the APIs that answer in milliseconds, the search that finds the right thing, and the AI layer that stays honest. Lately that means multi-tenant platforms, Elasticsearch pipelines and retrieval-augmented LLM workflows that survive real traffic.";

export const marquee = [
  "Microservices",
  "LLM workflows",
  "RAG",
  "Search infrastructure",
  "Multi-tenant RBAC",
  "FastAPI",
  "NestJS",
  "Elasticsearch",
  "Vector search",
  "System design",
  "Domain modelling",
  "Claude Code",
];

/** "Domain first, code second" — the Approach section. */
export const principles = [
  {
    icon: "cog",
    title: "Learn the domain, deep enough",
    body: "Building a CAD tool meant learning mechanical engineering — geometry, tolerances, how parts are made and fit together — to the level the product needed, so I could reason the way its engineers do.",
    tags: ["CAD", "Mechanical fundamentals", "Geometry"],
  },
  {
    icon: "network",
    title: "Supply chains & business logic",
    body: "Mapping commodities to suppliers meant learning how sourcing and SCM actually work, so the data model matches how buyers and suppliers think — not just how the tables join.",
    tags: ["SCM", "Procurement", "Multi-tenant SaaS"],
  },
  {
    icon: "bot",
    title: "AI removes toil, not people",
    body: "I put AI where work is repetitive and manual — extraction, scraping, triage, structured outputs — wrapped in validation. The goal is fewer copy-paste hours for people, not fewer people.",
    tags: ["LLM workflows", "RAG", "Validation layers"],
  },
  {
    icon: "terminal",
    title: "Claude Code in the loop",
    body: "My daily pair for exploring codebases, scaffolding, refactors, tests and reviews. It speeds up the typing; I own the architecture, the trade-offs and every line that ships.",
    tags: ["Claude Code", "Agentic workflows", "Code review"],
  },
] as const;

export const workflow = [
  { step: "Understand", text: "Sit with the users. Learn the vocabulary, the constraints and what actually hurts." },
  { step: "Model", text: "Turn the domain into data models, boundaries and rules that match reality." },
  { step: "Build", text: "Ship services that scale on their own — observable, secure, multi-tenant." },
  { step: "Automate", text: "Hand the repetitive parts to AI, keep humans on the judgement calls." },
];

/** "CAD simulation" section: CAD skills and the modelling workflow, next to the playable gearbox. */
export const cadSim = {
  intro:
    "Building a CAD tool meant learning mechanical engineering to the level the product needed: gear geometry, tolerances, how parts are made and fit together. The gearbox here is modelled the same way, then driven by a physics simulation.",
  steps: [
    { title: "Learn the mechanics", body: "Gear geometry, loads, tolerances and how parts are made, deep enough to reason like the engineers who use the tool." },
    { title: "Capture the parameters", body: "Bore, stroke, compression, ratios, masses: the numbers that decide how the real thing behaves." },
    { title: "Model it in CAD", body: "Parametric, code-driven models, so the geometry and its parameters never drift apart." },
    { title: "Check fit and motion", body: "Meshing, clearances and kinematics: parts that interlock and move the way they should." },
    { title: "Simulate the physics", body: "Pressure, inertia, friction and drag, to test how it behaves before anything is built." },
  ],
  physics: {
    title: "Not a scripted animation",
    body: "No line of code says “go faster” or “show 120 N·m”. Your buttons only move the throttle, the brake and the gear lever, like a driver's. Everything else is calculated, thousands of times a second:",
    chain: ["Throttle", "Airflow", "Cylinder pressure", "Crank torque", "Clutch", "Gears", "Wheels", "Car"],
    proof: "Make the car twice as heavy and it accelerates half as fast; shrink the pistons and the torque drops with their area; take away the fuel and it won't start. Torque, idle, engine braking and stopping distance all come out of the equations.",
  },
  skills: ["Parametric CAD", "Gear kinematics", "Tolerances & fits", "Code-based CAD (Sculta)", "Three.js / WebGL", "Physics simulation", "Mechanical simulation"],
};

export const navLinks = [
  { id: "approach", label: "Approach" },
  { id: "simulation", label: "Simulation" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Stack" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

export type Experience = {
  slug: string;
  company: string;
  title: string;
  location: string;
  dates: string;
  type: string;
  current?: boolean;
  summary: string;
  points: string[];
  tags: string[];
};

export const experiences: Experience[] = [
  {
    slug: "partmatters",
    company: "Part Matters",
    title: "Full-stack Developer",
    location: "Chennai",
    dates: "May 2025 — Present",
    type: "Full-time",
    current: true,
    summary:
      "Owning the backend of a complex multi-tenant business & data-management platform — from monolith to microservices.",
    points: [
      "Designed a modular microservices architecture (NestJS, FastAPI) separating API, core logic and AI workloads — each independently scalable.",
      "Built a high-performance search & logging stack with ELK, Docker and Redis caching, sharply improving response times and observability.",
      "Implemented multi-tenant RBAC and modeled hierarchical data with adjacency lists + BFS traversal for commodity-to-supplier mapping.",
      "Shipped an AI assistant on LLM APIs with validation layers and FAISS retrieval for reliable, context-aware conversations.",
    ],
    tags: ["Microservices", "ELK", "RBAC", "LLM", "FAISS"],
  },
  {
    slug: "locobuzz",
    company: "Locobuzz Solutions",
    title: "Python Developer Intern",
    location: "Mumbai",
    dates: "Mar 2024 — Jun 2024",
    type: "Internship",
    summary: "Data-retrieval services, scraping pipelines and platform reliability fixes for a social-listening SaaS.",
    points: [
      "Engineered a TikTok data-retrieval service handling 5,000+ daily API calls, cutting manual collection time by 70%.",
      "Automated Amazon/Flipkart review scraping with Scrapy — 50K+ reviews collected at 95% accuracy.",
      "Implemented share-link expiration, blocking 100% of expired-link access.",
      "Fixed timezone discrepancies affecting 1,200+ active users, improving dashboard reliability.",
    ],
    tags: ["Python", "Scrapy", "APIs", "PostgreSQL"],
  },
];

export const skillGroups = [
  { key: "lang", title: "Languages", items: ["Python", "TypeScript", "JavaScript"] },
  { key: "fw", title: "Frameworks", items: ["FastAPI", "NestJS", "Django", "Next.js", "React"] },
  { key: "ai", title: "AI / ML", items: ["PyTorch", "XGBoost", "Scikit-learn", "FAISS", "Vector Embeddings", "RAG"] },
  { key: "data", title: "Data", items: ["PostgreSQL", "MongoDB", "Redis", "Elasticsearch", "SQLite"] },
  { key: "ops", title: "DevOps", items: ["Docker", "Git", "CI/CD", "Azure VM", "pm2"] },
  { key: "tools", title: "Tooling", items: ["Claude Code", "GitHub Copilot", "VS Code", "ESLint", "Prettier"] },
] as const;

export const education = {
  school: "SRM University of Science and Technology",
  degree: "B.Tech, Computer Science — AI/ML Specialization",
  dates: "Sep 2020 — Jun 2024",
};
