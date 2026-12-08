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

export const navLinks = [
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
  { key: "tools", title: "Tooling", items: ["GitHub Copilot", "VS Code", "ESLint", "Prettier"] },
] as const;

export const education = {
  school: "SRM University of Science and Technology",
  degree: "B.Tech, Computer Science — AI/ML Specialization",
  dates: "Sep 2020 — Jun 2024",
};
