import { cn } from "@/lib/utils";

type GiftedTalesLogoProps = {
  className?: string;
  variant?: "compact" | "hero" | "full" | "footer";
};

const variantStyles = {
  compact: {
    root: "gap-1.5",
    name: "text-[1.45rem] leading-none sm:text-[1.65rem]",
    tagline:
      "mt-1 hidden text-[0.46rem] font-extrabold uppercase tracking-[0.34em] text-[var(--gifted-copper)] sm:block",
    heart: "h-3.5 w-3.5 sm:h-4 sm:w-4",
  },
  hero: {
    root: "gap-2",
    name: "text-5xl leading-none sm:text-6xl lg:text-7xl",
    tagline:
      "mt-2 text-[0.56rem] font-extrabold uppercase tracking-[0.34em] text-[var(--gifted-copper)] sm:text-[0.68rem] sm:tracking-[0.42em]",
    heart: "h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7",
  },
  full: {
    root: "gap-2",
    name: "text-5xl leading-none sm:text-7xl lg:text-8xl",
    tagline:
      "mt-3 text-[0.67rem] font-extrabold uppercase tracking-[0.42em] text-[var(--gifted-copper)] sm:text-xs",
    heart: "h-6 w-6 sm:h-8 sm:w-8",
  },
  footer: {
    root: "gap-1.5",
    name: "text-3xl leading-none",
    tagline:
      "mt-2 text-[0.56rem] font-extrabold uppercase tracking-[0.36em] text-[var(--gifted-copper)]",
    heart: "h-4 w-4",
  },
} satisfies Record<
  NonNullable<GiftedTalesLogoProps["variant"]>,
  Record<"root" | "name" | "tagline" | "heart", string>
>;

export function GiftedTalesLogo({
  className,
  variant = "compact",
}: GiftedTalesLogoProps) {
  const styles = variantStyles[variant];

  return (
    <span
      aria-label="Gifted Tales, A journey made just for you"
      className={cn("inline-flex flex-col", styles.root, className)}
    >
      <span className="inline-flex items-start">
        <span
          className={cn(
            "whitespace-nowrap font-heading font-bold text-transparent drop-shadow-[0_0_22px_rgba(241,191,124,0.22)]",
            "bg-[linear-gradient(105deg,#fff6df_0%,#f3c37f_28%,#d99063_58%,#ffe7b8_100%)] bg-clip-text",
            styles.name,
          )}
        >
          Gifted Tales
        </span>
        <svg
          aria-hidden="true"
          className={cn(
            "-ml-1 mt-0.5 shrink-0 overflow-visible text-[var(--gifted-gold-soft)] drop-shadow-[0_0_14px_rgba(244,193,132,0.46)]",
            styles.heart,
          )}
          fill="none"
          viewBox="0 0 18 18"
        >
          <path
            d="M9 15.2C6.1 12.9 2.3 10.1 2.3 6.6c0-1.9 1.3-3.2 3-3.2 1.2 0 2.4.7 3.1 1.9.7-1.2 1.9-1.9 3.1-1.9 1.8 0 3 1.3 3 3.2 0 3.5-3.8 6.3-6.7 8.6Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </span>
      <span className={styles.tagline}>A Journey Made Just For You</span>
    </span>
  );
}
