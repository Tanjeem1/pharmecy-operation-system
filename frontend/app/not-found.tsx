import Link from "next/link";
import { AppShell } from "@/components/AppShell";

export default function NotFound() {
  return (
    <AppShell branchLabel="JIM Pharmacy">
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-2 text-slate-600">
          That branch or medicine is not available.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-teal-700 px-5 py-2 font-semibold text-white"
        >
          Go to Uttara (main branch)
        </Link>
      </div>
    </AppShell>
  );
}
