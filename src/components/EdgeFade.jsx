export function EdgeFade({ left = false }) {
  return (
    <div
      className={`pointer-events-none absolute top-0 ${
        left ? "left-0 bg-gradient-to-r" : "right-0 bg-gradient-to-l"
      } from-white via-white/70 to-transparent h-full w-10 rounded-${
        left ? "l" : "r"
      }-3xl`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="animate-pulse card bg-base-100/80 backdrop-blur rounded-3xl shadow">
      <div className="card-body items-center text-center p-8">
        <div className="h-5 w-32 bg-base-300/70 rounded mb-3" />
        <div className="w-36 h-36 rounded-full bg-base-300/70 mb-3" />
        <div className="h-8 w-24 bg-base-300/70 rounded mb-1" />
        <div className="h-4 w-28 bg-base-300/70 rounded" />
        <div className="grid grid-cols-3 gap-3 w-full mt-5">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-12 bg-base-300/70 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
