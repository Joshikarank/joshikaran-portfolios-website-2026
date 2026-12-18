function Bone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-foreground/[0.07] ${className}`} />;
}

export default function CaseFileSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-5 pb-16 pt-28 sm:px-8 sm:pt-36" aria-busy="true" aria-label="Loading experience details">
      <Bone className="h-10 w-36 rounded-full" />
      <Bone className="mt-14 h-3 w-40" />
      <Bone className="mt-5 h-16 w-3/4 sm:h-24" />
      <Bone className="mt-4 h-5 w-48" />
      <div className="mt-16 space-y-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-3 rounded-[2rem] border border-line bg-card p-8">
            <Bone className="h-6 w-48" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-11/12" />
            <Bone className="h-3 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
