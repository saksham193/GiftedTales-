import { Music2, Pause, Play } from "lucide-react";

import { SceneCard } from "@/components/gift/design/scene-card";

export function SoundtrackPanel({
  isPlaying,
}: {
  isPlaying: boolean;
}) {
  return (
    <SceneCard className="flex items-center gap-4 px-5 py-4 text-left">
      <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[radial-gradient(circle_at_36%_30%,var(--rose-light),var(--rose-dark)_42%,#12060f_43%)] text-[var(--gold-pale)] shadow-[0_12px_28px_rgba(0,0,0,0.28)]">
        <Music2 aria-hidden className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-xl font-bold text-[var(--gold-pale)]">
          Our Soundtrack
        </span>
        <span className="mt-1 block font-sans text-sm font-semibold text-[var(--muted-rose)]">
          A song that plays in my heart when I think of you...
        </span>
      </span>
      {isPlaying ? (
        <Pause aria-hidden className="h-5 w-5 text-[var(--gold-pale)]" />
      ) : (
        <Play aria-hidden className="h-5 w-5 text-[var(--gold-pale)]" />
      )}
    </SceneCard>
  );
}
