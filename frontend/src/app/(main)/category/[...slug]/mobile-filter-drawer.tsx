"use client";
import type { ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  onReset: () => void;
  children: ReactNode;
}

export function MobileFilterDrawer({ open, onClose, onReset, children }: Props) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 lg:hidden transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed left-0 top-0 bottom-0 z-50 w-72 bg-white p-6 overflow-y-auto overflow-x-hidden lg:hidden transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-lg font-medium">Filters</h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReset}
              className="flex min-h-11 items-center text-sm text-neutral-600 hover:text-[var(--primary)] underline transition-colors"
            >
              Reset
            </button>
            <button
              onClick={onClose}
              className="h-11 w-11 flex items-center justify-center"
              aria-label="Close filters"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        {children}
      </aside>
    </>
  );
}