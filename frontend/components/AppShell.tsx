import type { ReactNode } from "react";
import { BranchSidebar } from "./BranchSidebar";
import { Header } from "./Header";

export function AppShell({
  branchLabel,
  children,
}: {
  branchLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f3faf7]">
      <Header branchLabel={branchLabel} />
      <div className="relative flex flex-1 overflow-x-clip">
        <BranchSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
      <footer className="border-t border-teal-100 bg-white px-5 py-4 text-center text-xs text-slate-500">
        Medicine information is for browsing at JIM Pharmacy. Ask a pharmacist
        or doctor before use. Not a substitute for professional advice.
      </footer>
    </div>
  );
}
