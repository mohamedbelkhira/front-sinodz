import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ size = "default", className, inverse = false }: { size?: "small" | "default" | "large"; className?: string; inverse?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image src="/brand/sinodz-logo.jpeg" alt="" width={54} height={54} priority className={cn("rounded-full object-cover", size === "small" ? "size-10" : "size-12")} />
      <div>
        <div className="brand-wordmark"><span className={inverse ? "text-white" : "text-brand-green"}>Sino</span><span className="text-primary">Dz</span><span className={inverse ? "text-white" : "text-secondary"}>.</span></div>
        <div className={cn("mt-0.5 text-[11px] font-bold tracking-[.18em] uppercase", inverse ? "text-white/70" : "text-muted-foreground")}>Import / Export</div>
      </div>
    </div>
  );
}
