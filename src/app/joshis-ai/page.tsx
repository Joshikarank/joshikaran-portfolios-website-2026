import { notFound } from "next/navigation";
import Chat from "@/components/joshis-ai/Chat";
import { features } from "@/lib/features";

export default function JoshiAIPage() {
  // Chat is parked behind a feature flag — see src/lib/features.ts.
  if (!features.aiChat) notFound();

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
      <div className="w-full max-w-4xl"><Chat /></div>
    </main>
  );
}
