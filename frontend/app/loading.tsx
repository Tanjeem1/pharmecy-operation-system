import { AppShell } from "@/components/AppShell";

export default function Loading() {
  return (
    <AppShell branchLabel="JIM Pharmacy">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-7 h-10 w-64 animate-pulse rounded-xl bg-teal-100" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-2xl border border-teal-100 bg-white"
            />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
