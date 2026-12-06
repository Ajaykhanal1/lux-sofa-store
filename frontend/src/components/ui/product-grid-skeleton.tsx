import { Container } from "@/components/ui/container";

export function ProductGridSkeleton() {
  return (
    <Container>
      <div className="py-8">
        <div className="mb-8">
          <div className="h-7 w-48 bg-neutral-200 rounded animate-pulse" />
          <div className="h-4 w-72 max-w-full bg-neutral-100 rounded mt-2 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 md:gap-6">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-neutral-200 rounded-[10px] mb-2" />
              <div className="h-4 bg-neutral-100 rounded w-3/4 mb-2" />
              <div className="h-4 bg-neutral-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}