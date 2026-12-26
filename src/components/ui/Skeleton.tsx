/** Loading placeholder bars, per the design's loading state. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`h-3.5 rounded-[6px] bg-line motion-safe:animate-pulse ${className}`} />;
}

/** Three-line skeleton block for cards while the first snapshot loads. */
export function CardSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton />
      <Skeleton className="w-3/5" />
    </div>
  );
}
