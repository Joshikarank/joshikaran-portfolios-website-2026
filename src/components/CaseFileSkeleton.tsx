import Skeleton from "@/components/fx/Skeleton";

export default function CaseFileSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8 sm:pt-36" aria-busy="true" aria-label="Loading experience details">
      <Skeleton className="h-9 w-32 rounded-full" />
      <Skeleton className="mt-14 h-3 w-40" />
      <Skeleton className="mt-5 h-14 w-3/4 sm:h-20" />
      <Skeleton className="mt-4 h-5 w-48" />
      <div className="mt-6 flex gap-2">
        <Skeleton className="h-8 w-24 rounded-full" />
        <Skeleton className="h-8 w-36 rounded-full" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
      <div className="mt-16 space-y-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="glass space-y-3 rounded-3xl p-8">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-11/12" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
