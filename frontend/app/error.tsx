"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f3faf7] px-4 text-center">
      <h1 className="text-2xl font-bold text-slate-900">
        Could not load the pharmacy
      </h1>
      <p className="mt-2 max-w-md text-slate-600">
        The server did not respond. Make sure the FastAPI backend is running on
        port 8000, then try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
      >
        Retry
      </button>
    </div>
  );
}
