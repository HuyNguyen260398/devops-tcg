import { conceptCards } from "@devops/concepts";

// Phase 1 placeholder. The map replaces this in Phase 2.
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center gap-4 px-5 py-10">
      <h1 className="text-3xl font-bold">DevOps City</h1>
      <p className="text-ink-soft">
        {conceptCards.length} DevOps concepts are moving into town. The city is
        under construction.
      </p>
    </main>
  );
}
