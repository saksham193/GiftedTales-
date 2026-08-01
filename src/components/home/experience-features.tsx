import {
  Clapperboard,
  Heart,
  HeartHandshake,
  ImageIcon,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

type ExperienceFeature = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const features: ExperienceFeature[] = [
  {
    title: "Cinematic Experience",
    description: "Every moment unfolds like a beautifully directed story.",
    icon: Clapperboard,
  },
  {
    title: "Personalized Just for You",
    description:
      "Names, memories and messages shaped around one special person.",
    icon: Heart,
  },
  {
    title: "Interactive Magic",
    description:
      "Secret unlocks, playful surprises and meaningful interactions.",
    icon: Sparkles,
  },
  {
    title: "Beautiful Memories",
    description: "Bring photos, stories and shared moments together.",
    icon: ImageIcon,
  },
  {
    title: "Made with Love",
    description: "A thoughtful digital keepsake created from the heart.",
    icon: HeartHandshake,
  },
];

export function ExperienceFeatures() {
  return (
    <section
      aria-labelledby="experience-features-title"
      className="mx-auto w-full max-w-7xl px-5 py-10 sm:py-14"
    >
      <h2 id="experience-features-title" className="sr-only">
        Gifted Tales experience features
      </h2>
      <div className="relative overflow-hidden rounded-[1.6rem] border border-[color-mix(in_srgb,var(--gifted-gold)_30%,transparent)] bg-[linear-gradient(135deg,rgba(255,255,255,0.09),rgba(255,255,255,0.03)_52%,rgba(255,93,157,0.06))] px-4 py-7 shadow-[0_30px_90px_rgba(0,0,0,0.36),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[1.6rem] bg-[radial-gradient(circle_at_top_left,rgba(255,93,157,0.16),transparent_40%),radial-gradient(circle_at_85%_5%,rgba(235,181,103,0.14),transparent_34%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--gifted-gold),transparent)] opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute -right-12 top-8 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(255,93,157,0.16),transparent_68%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="absolute -top-16 left-1/2 h-32 w-2/3 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(235,181,103,0.2),transparent_66%)]"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <article
                className="group relative overflow-hidden rounded-[1.15rem] border border-white/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] px-4 py-5 text-center shadow-[0_16px_38px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--gifted-gold)_48%,transparent)] hover:bg-white/[0.055] hover:shadow-[0_20px_48px_rgba(94,25,72,0.36)] motion-reduce:hover:translate-y-0 lg:rounded-none lg:px-5"
                key={feature.title}
              >
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-6 left-0 top-6 hidden w-px bg-[linear-gradient(180deg,transparent,rgba(235,181,103,0.36),transparent)] lg:block"
                  />
                ) : null}
                <span className="relative mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-[color-mix(in_srgb,var(--gifted-gold)_34%,transparent)] bg-[linear-gradient(145deg,rgba(18,8,23,0.95),rgba(33,16,31,0.82))] text-[var(--gifted-gold)] shadow-[0_0_36px_rgba(235,181,103,0.24)] transition duration-300 group-hover:border-[var(--gifted-gold)] group-hover:text-[var(--gifted-gold-soft)]">
                  <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.24),transparent_40%)]" />
                  <Icon aria-hidden="true" className="relative h-7 w-7" />
                </span>
                <h3 className="mt-4 font-heading text-2xl font-bold leading-7 text-[var(--gifted-gold-soft)]">
                  {feature.title}
                </h3>
                <p className="mx-auto mt-2 max-w-52 text-sm leading-6 text-[var(--gifted-muted)]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
