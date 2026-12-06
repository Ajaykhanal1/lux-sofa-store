export default function HomeLoading() {
  return (
    <main className="home-page flex-1 bg-white" aria-busy="true" aria-label="Loading homepage">
      <div className="mx-auto max-w-[1300px] px-5 py-16">
        <div className="h-3 w-28 animate-pulse bg-neutral-200" />
        <div className="mt-4 h-9 w-72 max-w-full animate-pulse bg-neutral-200" />
        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index}>
              <div className="aspect-[378/415] animate-pulse bg-neutral-100" />
              <div className="mt-4 h-4 w-4/5 animate-pulse bg-neutral-100" />
              <div className="mt-2 h-4 w-1/3 animate-pulse bg-neutral-100" />
              <div className="mt-3 h-10 animate-pulse bg-neutral-100" />
            </div>
          ))}
        </div>
      </div>
      <div className="h-[360px] animate-pulse bg-neutral-100 md:h-[560px]" />
      <div className="mx-auto max-w-[1300px] px-5 py-16">
        <div className="h-3 w-32 animate-pulse bg-neutral-200" />
        <div className="mt-4 h-9 w-64 max-w-full animate-pulse bg-neutral-200" />
        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="aspect-[378/415] animate-pulse bg-neutral-100" />
          ))}
        </div>
      </div>
    </main>
  );
}
