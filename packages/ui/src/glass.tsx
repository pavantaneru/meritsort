import type { HTMLAttributes } from "react";

import { cn } from "./cn";

export const GlassPanel = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-[28px] border border-white/30 bg-white/14 shadow-[0_20px_80px_rgba(9,22,44,0.18)] backdrop-blur-2xl",
      className
    )}
    {...props}
  />
);

export const SectionHeading = ({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h2
    className={cn("text-lg font-semibold tracking-[-0.03em] text-slate-900", className)}
    {...props}
  />
);
