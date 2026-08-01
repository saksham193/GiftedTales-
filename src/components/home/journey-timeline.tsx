import {
  Eye,
  ImagePlus,
  Palette,
  Send,
  type LucideIcon,
} from "lucide-react";

type JourneyStep = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const journeySteps: JourneyStep[] = [
  {
    number: "01",
    title: "Choose a theme",
    description:
      "Select a visual world that matches their personality and your occasion.",
    icon: Palette,
  },
  {
    number: "02",
    title: "Add memories",
    description:
      "Upload photos, write messages and add the moments that matter.",
    icon: ImagePlus,
  },
  {
    number: "03",
    title: "Preview the journey",
    description:
      "Experience every screen live and refine the story before sharing.",
    icon: Eye,
  },
  {
    number: "04",
    title: "Share one private link",
    description: "Send a secure personal link and let the surprise unfold.",
    icon: Send,
  },
];

export function JourneyTimeline() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="mx-auto w-full max-w-7xl px-5 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-black uppercase tracking-[0.34em] text-[var(--gifted-rose)]">
          The journey
        </p>
        <h2
          id="how-title"
          className="mt-4 text-balance font-heading text-4xl font-bold leading-tight text-[var(--gifted-ivory)] sm:text-5xl"
        >
          From your memories to their magical journey
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-base leading-7 text-[var(--gifted-muted)] sm:text-lg">
          Create an unforgettable experience in four simple steps. No coding,
          design skills or complicated setup required.
        </p>
      </div>

      <div className="relative mt-12 lg:mt-16">
        <span
          aria-hidden="true"
          className="absolute left-7 top-0 h-full w-px bg-[linear-gradient(180deg,transparent,rgba(235,181,103,0.78),rgba(255,93,157,0.5),transparent)] opacity-80 lg:left-0 lg:right-0 lg:top-7 lg:mx-auto lg:h-px lg:w-[78%]"
        />
        <div className="grid gap-5 lg:grid-cols-4">
          {journeySteps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                className="group relative grid grid-cols-[3.5rem_1fr] gap-4 lg:grid-cols-1 lg:gap-5"
                key={step.number}
              >
                <div className="relative z-10 flex justify-center lg:justify-start">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--gifted-gold)_48%,transparent)] bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),rgba(12,7,16,0.95))] font-heading text-xl font-bold text-[var(--gifted-gold-soft)] shadow-[0_0_36px_rgba(235,181,103,0.24)] transition duration-300 group-hover:scale-105 group-hover:border-[var(--gifted-gold)] motion-reduce:group-hover:scale-100 lg:mx-auto">
                    {step.number}
                  </span>
                </div>

                <div
                  className="relative overflow-hidden rounded-[1.35rem] border border-white/10 bg-[linear-gradient(145deg,rgba(255,255,255,0.085),rgba(255,255,255,0.03)_55%,rgba(255,93,157,0.05))] p-5 text-left shadow-[0_24px_80px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.12)] outline-none transition duration-300 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--gifted-gold)_45%,transparent)] hover:shadow-[0_28px_95px_rgba(94,25,72,0.42)] focus-visible:border-[var(--gifted-gold)] focus-visible:ring-4 focus-visible:ring-[#f1bf7c]/35 motion-reduce:hover:translate-y-0 sm:p-6"
                  tabIndex={0}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[1.35rem] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_46%),radial-gradient(circle_at_bottom_right,rgba(255,93,157,0.08),transparent_42%)]" />
                  <span
                    aria-hidden="true"
                    className="absolute right-5 top-5 h-2 w-2 rounded-full bg-[var(--gifted-rose)] shadow-[0_0_18px_rgba(220,74,143,0.7)]"
                  />
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[linear-gradient(145deg,rgba(255,93,157,0.16),rgba(235,181,103,0.12))] text-[var(--gifted-gold-soft)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition duration-300 group-hover:rotate-3 motion-reduce:group-hover:rotate-0">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-bold text-[var(--gifted-ivory)]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--gifted-muted)]">
                    {step.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
