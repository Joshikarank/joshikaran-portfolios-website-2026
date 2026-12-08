import SectionHeading from "@/components/SectionHeading";
import Timeline from "@/components/Timeline";
import { experiences } from "@/lib/data";

export default function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHeading
        index="02"
        label="Flight log"
        title={
          <>
            Where I&apos;ve <span className="text-primary">landed</span>.
          </>
        }
        description="Production systems, real users and the decisions behind them. Open a case file for the full story."
      />
      <Timeline experiences={experiences} />
    </section>
  );
}
