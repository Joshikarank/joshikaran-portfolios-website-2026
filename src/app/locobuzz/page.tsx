import type { Metadata } from "next";
import CaseFile, { type CaseSection } from "@/components/CaseFile";
import { experiences } from "@/lib/data";

export const metadata: Metadata = { title: "Locobuzz Solutions — Experience · Joshikaran K" };

const sections: CaseSection[] = [
  {
    kind: "text",
    title: "How I joined",
    paragraphs: [
      "I joined Locobuzz Solutions through college placements. This opportunity came during my final year of engineering, and it was an exciting chance to gain real-world experience in software development.",
    ],
  },
  {
    kind: "grid",
    title: "Training period (3 months)",
    intro: "During the initial 3-month training period, I underwent comprehensive learning covering:",
    columns: [
      { title: "Core", items: ["Backend Development Fundamentals", "Python Core Programming", "Data Structures & Algorithms"] },
      { title: "Applied", items: ["JavaScript Fundamentals", "API Development", "PostgreSQL & DBMS"] },
    ],
  },
  {
    kind: "list",
    title: "Python developer role",
    intro: "After completing the training, I was appointed as a Python Developer and relocated to Locobuzz's Mumbai office. My primary responsibilities included:",
    items: [
      { label: "Bug fixing", text: "Identifying and resolving software bugs to improve system stability and performance" },
      { label: "Code optimization", text: "Refactoring and optimizing existing code for better efficiency and maintainability" },
      { label: "Web scraping", text: "Developing automated systems to collect and process web data using Scrapy" },
      { label: "Data pipeline", text: "Building robust data pipelines to store and process scraped data efficiently" },
    ],
  },
  {
    kind: "stats",
    title: "Key achievements",
    stats: [
      { value: "5,000+", label: "Daily API calls processed" },
      { value: "50K+", label: "Product reviews scraped" },
      { value: "95%", label: "Scraping accuracy" },
      { value: "100%", label: "Expired-link prevention" },
    ],
  },
  {
    kind: "list",
    title: "Overall experience",
    items: [
      { label: "Great team & culture", text: "Met competitive and highly skilled people, with helpful seniors and responsible HRs" },
      { label: "Amazing work environment", text: "Loved the work environment and could see a promising future at the company" },
      { label: "Personal circumstances", text: "Left the company right after internship due to personal issues and challenging circumstances" },
    ],
  },
];

export default function LocobuzzPage() {
  return <CaseFile exp={experiences.find((e) => e.slug === "locobuzz")!} sections={sections} />;
}
