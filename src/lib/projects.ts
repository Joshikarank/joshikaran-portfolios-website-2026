export type Project = {
  title: string;
  kind: string;
  metric: { value: string; label: string };
  description: string;
  tech: string[];
  github: string;
  liveUrl?: string;
  /** Which Sculta-built 3D scene represents the project. */
  model: "candles" | "pcb" | "rag" | "monogram";
};

export const projects: Project[] = [
  {
    title: "AI Crypto Trading Simulator",
    model: "candles",
    kind: "AI · Fintech · MVP",
    metric: { value: "78%", label: "XGBoost accuracy on 2M+ points" },
    description:
      "Microservices-based trading simulator pairing an XGBoost price model with a fine-tuned Mistral-7B + RAG pipeline for real-time, sentiment-driven trade recommendations (↑80% relevance), wrapped in an interactive, user-centric UI.",
    tech: ["Next.js", "FastAPI", "XGBoost", "Mistral-7B", "RAG"],
    github: "https://github.com/",
  },
  {
    title: "PCB Defect Detection",
    model: "pcb",
    kind: "Computer Vision",
    metric: { value: "95%", label: "accuracy · 6 defect classes" },
    description:
      "YOLOv11 detector trained on 30K+ images with real-time inference from live camera or uploads, cutting inspection time by 60%. Served via a Flask backend.",
    tech: ["YOLOv11", "Flask", "Python", "OpenCV"],
    github: "https://github.com/",
  },
  {
    title: "RAGSTRUCT",
    model: "rag",
    kind: "LLM Infrastructure",
    metric: { value: "−60%", label: "token usage" },
    description:
      "Custom RAG pipeline with key-level (field-wise) retrieval that turns unstructured text into structured JSON schemas, using FAISS embeddings to improve factual accuracy and curb hallucinations.",
    tech: ["RAG", "FAISS", "LLM", "Python"],
    github: "https://github.com/",
  },
  {
    title: "This Portfolio",
    model: "monogram",
    kind: "Web · Design engineering",
    metric: { value: "Live", label: "deployed on Vercel" },
    description:
      "The site you're on — Next.js, React Three Fiber and Framer Motion. Every 3D object is modelled as watertight geometry in Sculta (a Rust CAD engine) and rendered live through a single shared WebGL canvas. Built with Claude Code as my pair, with me owning the design and architecture.",
    tech: ["Next.js", "Three.js", "R3F", "Sculta", "Claude Code"],
    github: "https://github.com/",
    liveUrl: "/",
  },
];
