import { cn } from "@/lib/utils";

function Progress({
  value = 0,
  className,
  indicatorClassName,
  indicatorColor,
}: {
  value?: number;
  className?: string;
  indicatorClassName?: string;
  /** Explicit CSS color for the indicator, overrides the default primary fill */
  indicatorColor?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-muted",
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out",
          !indicatorColor && "bg-primary",
          indicatorClassName
        )}
        style={{
          width: `${clamped}%`,
          backgroundColor: indicatorColor,
        }}
      />
    </div>
  );
}

export { Progress };
