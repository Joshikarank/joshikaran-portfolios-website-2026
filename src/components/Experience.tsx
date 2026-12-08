import SectionHeading from "@/components/SectionHeading";
import Timeline from "@/components/Timeline";
import { experiences } from "@/lib/data";

export default function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <SectionHeading
        index="02"
        label="Experience"
        title={
          <>
            Professional <span className="text-primary">experience</span>.
          </>
        }
        description="Production systems, real users and the engineering decisions behind them. Open any role for the full details."
      />
      <Timeline experiences={experiences} />
    </section>
  );
}
