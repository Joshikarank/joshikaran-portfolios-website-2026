import { Cpu, MapPin, Radio, Search, ShieldCheck, Sparkles } from "lucide-react";
import Reveal from "@/components/fx/Reveal";
import Spotlight from "@/components/fx/Spotlight";
import SectionHeading from "@/components/SectionHeading";
import { education, profile } from "@/lib/data";

const pillars = [
  { icon: Cpu, title: "Distributed systems", text: "Modular NestJS + FastAPI microservices, separating API, core logic and AI workloads." },
  { icon: Search, title: "Search & observability", text: "ELK, Redis caching and Docker — fast queries and logs you can actually read." },
  { icon: Sparkles, title: "Applied AI", text: "LLM assistants with validation layers, FAISS retrieval and RAG pipelines." },
  { icon: ShieldCheck, title: "Secure multi-tenancy", text: "RBAC, tenant isolation and privacy-conscious data modelling." },
];

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHeading
        index="01"
        label="About"
        title={
          <>
            Engineering systems that <span className="text-primary">don&apos;t blink</span> under load.
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-6 md:gap-5">
        <Reveal className="md:col-span-4">
          <Spotlight className="h-full p-7 sm:p-9">
            <p className="hud text-primary">Transmission · Bio</p>
            <p className="mt-5 text-lg leading-relaxed text-foreground/85 sm:text-xl sm:leading-relaxed">{profile.bio}</p>
          </Spotlight>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-2">
          <Spotlight className="flex h-full flex-col justify-between gap-8 p-7">
            <div className="space-y-5">
              <div>
                <p className="hud text-muted-foreground">Base</p>
                <p className="mt-1.5 flex items-center gap-2 font-medium">
                  <MapPin className="h-4 w-4 text-primary" /> {profile.location}
                </p>
              </div>
              <div>
                <p className="hud text-muted-foreground">Training</p>
                <p className="mt-1.5 font-medium leading-snug">{education.school}</p>
                <p className="text-sm text-muted-foreground">{education.degree}</p>
                <p className="hud mt-1 text-[0.6rem] text-primary">{education.dates}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary/10 p-3.5">
              <Radio className="h-5 w-5 shrink-0 text-primary" />
              <p className="text-sm leading-snug">
                <span className="font-semibold">Receiving offers</span>
                <span className="block text-xs text-muted-foreground">Backend · AI · Full-stack roles</span>
              </p>
            </div>
          </Spotlight>
        </Reveal>

        {pillars.map((p, i) => (
          <Reveal key={p.title} delay={0.05 * i} className="md:col-span-3 lg:col-span-3 xl:col-span-3">
            <Spotlight className="flex h-full items-start gap-4 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary transition-transform duration-500 group-hover/spot:rotate-[8deg] group-hover/spot:scale-110">
                <p.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-base font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            </Spotlight>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
