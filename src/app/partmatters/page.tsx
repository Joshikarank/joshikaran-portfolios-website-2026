import type { Metadata } from "next";
import CaseFile, { type CaseSection } from "@/components/CaseFile";
import { experiences } from "@/lib/data";

export const metadata: Metadata = { title: "Part Matters — Experience · Joshikaran K" };

const sections: CaseSection[] = [
  {
    kind: "text",
    title: "How I joined",
    paragraphs: [
      "After a period of upskilling and building projects while actively engaging on LinkedIn and coding platforms, I connected with the hiring manager and earned an interview opportunity. I cleared the interview process and joined Part Matters as a Graduate Engineer Trainee (GET). The first 2 months were focused on learning platform concepts before I began working on a single, complex multi-tenant business and data management platform.",
      "The project was backend-heavy, with database, API, and microservices ownership. It was a highly componentized system with challenging business and data management requirements.",
    ],
  },
  {
    kind: "text",
    title: "Building approach",
    paragraphs: [
      "We started with a monolith-first approach in Next.js to validate the product quickly and deliver a working demo. After the demo phase, I migrated the backend into modular microservices, moving process-heavy services into NestJS while keeping the frontend stable and integrated.",
    ],
  },
  {
    kind: "list",
    title: "Technical responsibilities",
    items: [
      { label: "Microservices architecture", text: "Designed and implemented modular microservices using NestJS and FastAPI, separating API logic, core business logic, and AI workloads for optimal scalability." },
      { label: "Backend engineering", text: "Owned polyglot backend architecture using TypeScript, JavaScript, and Python, including database and API design validated by the technical manager." },
      { label: "AI/ML integration", text: "Built NLP and LLM API workflows with cache storage to reduce API hits and increase search relevance, used PaddleOCR and OpenCV for image processing, and applied semantic embeddings for searchable data." },
      { label: "Frontend collaboration", text: "Contributed to the Next.js frontend by fixing a longstanding AI component bug, improving skeleton UI, adding morph logo loaders, and integrating it with NestJS APIs." },
    ],
  },
  {
    kind: "grid",
    title: "Key technologies & tools",
    columns: [
      { title: "Backend", items: ["NestJS", "FastAPI", "Node.js", "Python"] },
      { title: "Infrastructure", items: ["Docker", "Elasticsearch", "Redis", "PostgreSQL"] },
      { title: "AI / ML", items: ["LLM APIs", "FAISS", "Vector Search", "AI Validation"] },
    ],
  },
  {
    kind: "stats",
    title: "Impact & achievements",
    stats: [
      { value: "Scalable", label: "Microservices architecture" },
      { value: "High-perf", label: "ELK stack & caching" },
      { value: "Secure", label: "Multi-tenant RBAC" },
      { value: "AI-powered", label: "Conversational assistants" },
    ],
  },
];

export default function PartMattersPage() {
  return <CaseFile exp={experiences.find((e) => e.slug === "partmatters")!} sections={sections} />;
}
