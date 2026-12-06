"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const ReviewsList = dynamic(
  () => import("@/components/ui/reviews-list").then((m) => ({ default: m.ReviewsList })),
  { ssr: false, loading: () => null }
);

export function ReviewsSection({ productId, count }: { productId: number; count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [liveCount, setLiveCount] = useState(count);

  useEffect(() => setLiveCount(count), [count]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="bg-white py-4 px-0 md:px-6 mb-[10px]">
      <h3 className="text-sm md:text-base font-medium text-black uppercase tracking-wide mb-3 pb-3 border-b border-neutral-200">Reviews ({liveCount || 0})</h3>
      {visible ? (
        <ReviewsList productId={productId} onCountChange={setLiveCount} />
      ) : (
        <div className="animate-pulse space-y-3 py-4">
          <div className="h-4 bg-neutral-200 rounded w-1/3" />
          <div className="h-3 bg-neutral-200 rounded w-full" />
          <div className="h-3 bg-neutral-200 rounded w-4/5" />
        </div>
      )}
    </div>
  );
}