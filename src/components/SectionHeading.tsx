import Reveal from "@/components/fx/Reveal";
import { cn } from "@/lib/utils";

type Props = {
  index: string;
  label: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
};

/** "// 02 · EXPERIENCE" eyebrow, large display title and an optional lede. */
export default function SectionHeading({ index, label, title, description, align = "left" }: Props) {
  return (
    <Reveal className={cn("mb-12 sm:mb-16", align === "center" && "text-center")}>
      <div className={cn("flex items-center gap-3", align === "center" && "justify-center")}>
        <span className="hud text-primary">{`// ${index}`}</span>
        <span className="h-px w-10 bg-gradient-to-r from-primary to-transparent" />
        <span className="hud text-muted-foreground">{label}</span>
      </div>
      <h2 className="mt-4 font-display text-[clamp(2rem,6vw,3.75rem)] font-semibold leading-[1] tracking-[-0.035em]">
        {title}
      </h2>
      {description && (
        <p className={cn("mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg", align === "center" && "mx-auto")}>
          {description}
        </p>
      )}
    </Reveal>
  );
}
