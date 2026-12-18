import { Skeleton as TemplateSkeleton } from "@/src/components/tailadmin/skeleton";
import { cn } from "@/src/lib/cn";

/** Placeholder de carga — barras animadas, sin spinner. */
export function Skeleton({ className }: { className?: string }) {
  return <TemplateSkeleton className={cn("bg-gray-200 dark:bg-gray-700", className)} aria-hidden />;
}
