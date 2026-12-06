"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Something went wrong</p>
        <h1 className="text-2xl font-bold text-slate-800 mb-3">We hit a snag</h1>
        <p className="text-slate-600 mb-6">
          The page ran into an unexpected error. Try again, or head back home.
        </p>
        {error.digest && (
          <p className="text-xs text-slate-400 mb-6 font-mono">Ref: {error.digest}</p>
        )}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}