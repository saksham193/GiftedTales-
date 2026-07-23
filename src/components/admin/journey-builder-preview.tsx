"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Maximize2,
  Monitor,
  Music2,
  RefreshCw,
  Smartphone,
  Sun,
} from "lucide-react";

import {
  type BuilderDraft,
  getBirthdayStats,
  getCakeOption,
  getPreviewImage,
  getThemeOption,
  getWrapOption,
} from "@/components/admin/journey-builder-data";
import { cn } from "@/lib/utils";

const previewFireflies = [
  ["8%", "10%", "0.7", "0.75rem"],
  ["17%", "22%", "0.95", "0.95rem"],
  ["30%", "8%", "0.58", "0.62rem"],
  ["43%", "19%", "0.82", "0.72rem"],
  ["56%", "12%", "0.66", "0.82rem"],
  ["71%", "24%", "0.9", "0.75rem"],
  ["88%", "11%", "0.68", "0.9rem"],
  ["12%", "42%", "0.78", "0.72rem"],
  ["29%", "55%", "0.54", "0.58rem"],
  ["48%", "48%", "0.98", "0.68rem"],
  ["78%", "46%", "0.75", "0.64rem"],
  ["91%", "59%", "0.68", "0.72rem"],
  ["18%", "75%", "0.92", "0.78rem"],
  ["36%", "84%", "0.62", "0.62rem"],
  ["57%", "78%", "0.88", "0.74rem"],
  ["74%", "88%", "0.58", "0.62rem"],
  ["90%", "80%", "0.8", "0.88rem"],
] as const;

const balloonColors = [
  "#ff5b99",
  "#ffb340",
  "#86d4ff",
  "#a970ff",
  "#7ee68b",
  "#ff8585",
] as const;

type JourneyBuilderPreviewProps = {
  draft: BuilderDraft;
  stepIndex: number;
  onStepDelta: (delta: -1 | 1) => void;
};

export function JourneyBuilderPreview({
  draft,
  stepIndex,
  onStepDelta,
}: JourneyBuilderPreviewProps) {
  return (
    <aside className="relative flex min-h-[44rem] flex-col overflow-hidden border-t border-white/8 bg-[#050108] px-6 py-7 text-white lg:min-h-svh lg:border-l lg:border-t-0 xl:px-9">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_22%_45%,rgba(110,24,78,0.22),transparent_30%),radial-gradient(circle_at_76%_45%,rgba(94,25,102,0.16),transparent_38%)]"
      />

      <PreviewToolbar />

      <div className="relative z-10 flex flex-1 items-center justify-center py-12">
        <div className="hidden flex-col gap-3 lg:absolute lg:left-6 lg:flex xl:left-9">
          <PreviewStepperButton
            label="Previous builder step"
            disabled={stepIndex === 0}
            onClick={() => onStepDelta(-1)}
          >
            <ArrowUp aria-hidden className="h-4 w-4" />
          </PreviewStepperButton>
          <PreviewStepperButton
            label="Next builder step"
            disabled={stepIndex === 10}
            onClick={() => onStepDelta(1)}
          >
            <ArrowDown aria-hidden className="h-4 w-4" />
          </PreviewStepperButton>
        </div>

        <div className="flex flex-col items-center gap-7">
          <PhoneFrame>
            <PreviewScreen draft={draft} stepIndex={stepIndex} />
          </PhoneFrame>
          <p className="text-center text-[0.66rem] font-black uppercase tracking-[0.34em] text-[#8f8299]">
            Mobile preview&nbsp;&nbsp;393 x 852
          </p>
        </div>
      </div>
    </aside>
  );
}

function PreviewToolbar() {
  return (
    <div className="relative z-20 flex items-center justify-end gap-2">
      <div className="flex rounded-full border border-white/12 bg-white/7 p-1 shadow-[0_18px_40px_rgba(0,0,0,0.28)]">
        <button
          type="button"
          aria-label="Mobile preview"
          aria-pressed
          className="flex h-9 w-10 items-center justify-center rounded-full bg-[#ec1983] text-white shadow-[0_0_28px_rgba(236,25,131,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
        >
          <Smartphone aria-hidden className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Desktop preview"
          className="flex h-9 w-10 items-center justify-center rounded-full text-white/50 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
        >
          <Monitor aria-hidden className="h-4 w-4" />
        </button>
      </div>
      <ToolbarIcon label="Refresh preview">
        <RefreshCw aria-hidden className="h-4 w-4" />
      </ToolbarIcon>
      <ToolbarIcon label="Expand preview">
        <Maximize2 aria-hidden className="h-4 w-4" />
      </ToolbarIcon>
      <ToolbarIcon label="Preview lighting">
        <Sun aria-hidden className="h-4 w-4 text-[#fbbf24]" />
      </ToolbarIcon>
    </div>
  );
}

function ToolbarIcon({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/7 text-white/60 transition hover:border-white/24 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa]"
    >
      {children}
    </button>
  );
}

function PreviewStepperButton({
  label,
  children,
  disabled,
  onClick,
}: {
  label: string;
  children: ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/8 text-white/55 transition hover:border-white/22 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6aaa] disabled:opacity-25"
    >
      {children}
    </button>
  );
}

function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative aspect-[393/852] h-[35.6rem] rounded-[2.35rem] border-[5px] border-[#151318] bg-[#050309] p-1 shadow-[0_28px_90px_rgba(0,0,0,0.48),0_0_0_1px_rgba(255,255,255,0.08)] max-[1380px]:h-[33rem]">
      <div className="absolute inset-x-16 top-0 z-20 mx-auto h-5 rounded-b-2xl bg-[#151318]" />
      <div className="h-full overflow-hidden rounded-[1.9rem] bg-[#050309]">
        {children}
      </div>
    </div>
  );
}

function PreviewScreen({
  draft,
  stepIndex,
}: {
  draft: BuilderDraft;
  stepIndex: number;
}) {
  const theme = getThemeOption(draft.themeId);

  return (
    <div
      className="relative h-full overflow-hidden px-5 py-7 text-center text-[#ffe66f]"
      style={{ background: theme.background }}
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_102%,rgba(99,7,9,0.5),transparent_50%),linear-gradient(180deg,rgba(0,0,0,0.1),rgba(0,0,0,0.24))]"
      />
      <PreviewFireflies color={theme.glow} />
      <div className="relative z-10 flex h-full flex-col items-center justify-center">
        <PreviewStage draft={draft} stepIndex={stepIndex} />
      </div>
      <button
        type="button"
        aria-label="Preview music"
        className="absolute bottom-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#b98536]/70 bg-[#09060b]/78 text-[#bca4ff] shadow-[0_0_22px_rgba(244,185,66,0.18)]"
      >
        <Music2 aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}

function PreviewFireflies({ color }: { color: string }) {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {previewFireflies.map(([left, top, opacity, size], index) => (
        <span
          key={`${left}-${top}`}
          className="absolute rounded-full"
          style={
            {
              left,
              top,
              opacity,
              width: size,
              height: size,
              backgroundColor: color,
              boxShadow: `0 0 18px 7px ${color}44`,
              animationDelay: `${index * 120}ms`,
            } as CSSProperties
          }
        >
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80" />
        </span>
      ))}
    </div>
  );
}

function PreviewStage({
  draft,
  stepIndex,
}: {
  draft: BuilderDraft;
  stepIndex: number;
}) {
  if (stepIndex <= 2) {
    return <GiftWrapPreview draft={draft} />;
  }

  if (stepIndex === 3) {
    return <CakePreview draft={draft} />;
  }

  if (stepIndex <= 5) {
    return <WelcomePreview draft={draft} />;
  }

  if (stepIndex === 6) {
    return <MemoryPreview draft={draft} />;
  }

  if (stepIndex === 7) {
    return <GamePreview draft={draft} />;
  }

  if (stepIndex === 8) {
    return <BalloonPreview draft={draft} />;
  }

  if (stepIndex === 9) {
    return <ScratchPreview draft={draft} />;
  }

  return <LetterPreview draft={draft} />;
}

function GiftWrapPreview({ draft }: { draft: BuilderDraft }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4">
      <h2 className="text-balance text-[2rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.52)]">
        A surprise awaits you... 🌟
      </h2>
      <p className="text-sm font-bold leading-5 text-[#d6a363]">
        ✨ Something special, just for you ✨
      </p>
      <GiftObject
        giftType={draft.giftType}
        wrapId={draft.wrapId}
        className="mt-3 h-52 w-60"
      />
      <p className="mt-2 text-base font-black text-[#dba35b]">
        Tap the gift to open 🎁
      </p>
    </div>
  );
}

function GiftObject({
  giftType,
  wrapId,
  className,
  compact = false,
}: {
  giftType: BuilderDraft["giftType"];
  wrapId: BuilderDraft["wrapId"];
  className?: string;
  compact?: boolean;
}) {
  const wrap = getWrapOption(wrapId);

  if (giftType === "envelope") {
    return (
      <div className={cn("relative mx-auto", className)}>
        <div
          className="absolute inset-x-[8%] bottom-[15%] h-[58%] rounded-md border border-white/18 shadow-[0_20px_40px_rgba(0,0,0,0.36)]"
          style={{ backgroundColor: wrap.lid }}
        />
        <div
          className="absolute inset-x-[8%] bottom-[15%] h-[58%] rounded-md"
          style={{
            background:
              "linear-gradient(150deg, #fff8e8 0 48%, transparent 48%), linear-gradient(210deg, #fff8e8 0 48%, transparent 48%)",
          }}
        />
        <div
          className="absolute left-1/2 top-[38%] h-10 w-10 -translate-x-1/2 rounded-full border border-white/16 bg-[#ec1983] text-lg font-black shadow-[0_8px_26px_rgba(236,25,131,0.5)]"
        >
          <span className="flex h-full items-center justify-center">♥</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative mx-auto", className)}>
      <div className="absolute inset-x-[13%] bottom-[7%] h-[18%] rounded-full bg-black/48 blur-md" />
      <div
        className="absolute inset-x-[17%] bottom-[18%] h-[42%] rounded-b-lg border border-white/10 shadow-[0_22px_46px_rgba(0,0,0,0.45)]"
        style={{
          background:
            wrap.id === "rainbow-pop"
              ? "linear-gradient(90deg,#ff5c91,#ffb23f,#70e6a1,#8b5cf6)"
              : `linear-gradient(135deg,${wrap.lid},${wrap.box} 58%,${wrap.shadow})`,
        }}
      >
        <span
          className="absolute left-1/2 top-0 h-full w-[17%] -translate-x-1/2"
          style={{ backgroundColor: wrap.ribbon }}
        />
        <span className="absolute inset-x-4 bottom-[22%] flex justify-between">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="h-1.5 w-1.5 rounded-full bg-white/80" />
          ))}
        </span>
      </div>
      <div
        className="absolute inset-x-[12%] bottom-[57%] h-[20%] rounded-md border border-white/12 shadow-[0_18px_35px_rgba(0,0,0,0.34)]"
        style={{
          background:
            wrap.id === "rainbow-pop"
              ? "linear-gradient(90deg,#ff7ab8,#ffd166,#8df5cc,#b794ff)"
              : `linear-gradient(180deg,${wrap.lid},${wrap.box})`,
        }}
      >
        <span
          className="absolute left-1/2 top-0 h-full w-[16%] -translate-x-1/2"
          style={{ backgroundColor: wrap.ribbon }}
        />
      </div>
      <span
        className={cn(
          "absolute left-[35%] top-[14%] rounded-[55%_45%_52%_48%] border border-white/14",
          compact ? "h-6 w-9" : "h-14 w-20",
        )}
        style={{
          background: `linear-gradient(135deg,#fff8c6,${wrap.ribbon})`,
        }}
      />
      <span
        className={cn(
          "absolute right-[35%] top-[14%] rounded-[45%_55%_48%_52%] border border-white/14",
          compact ? "h-6 w-9" : "h-14 w-20",
        )}
        style={{
          background: `linear-gradient(225deg,#fff8c6,${wrap.ribbon})`,
        }}
      />
      <span
        className={cn(
          "absolute left-1/2 top-[17%] -translate-x-1/2 rounded-full border border-white/14",
          compact ? "h-7 w-7" : "h-12 w-12",
        )}
        style={{
          background: `linear-gradient(135deg,#fff8c6,${wrap.ribbon})`,
        }}
      />
    </div>
  );
}

function CakePreview({ draft }: { draft: BuilderDraft }) {
  const stats = getBirthdayStats(draft.birthday);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <h2 className="text-balance text-[2rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.52)]">
        Happy Birthday {draft.recipientName || "Cutiepiee"} 🎂
      </h2>
      <p className="mt-3 text-sm font-black text-[#d6a363]">
        The World Has Been Better Since 💗
      </p>
      <div className="mt-4 grid w-full grid-cols-2 gap-3">
        <PreviewMetric label="Years" value={stats.years} />
        <PreviewMetric label="Days" value={stats.days} />
        <PreviewMetric label="Hours" value={stats.hours} />
        <PreviewMetric label="Minutes" value={stats.minutes} />
      </div>
      <CakeObject cakeId={draft.cakeId} className="mt-5 h-40 w-48" />
      <p className="mt-3 text-sm font-bold text-[#d6a363]">
        Tap the cake to blow the candles 🎂
      </p>
      <span className="mt-3 rounded-full border border-[#b98536]/65 bg-black/42 px-5 py-2 text-xs font-black text-[#ffe680]">
        🪄 Blow with your breath
      </span>
    </div>
  );
}

function PreviewMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0 text-center">
      <p className="truncate text-[1.55rem] font-black leading-none text-[#ffe66f] drop-shadow-[0_0_16px_rgba(255,216,90,0.45)]">
        {new Intl.NumberFormat("en-US").format(value)}
      </p>
      <p className="mt-1 text-[0.58rem] font-black uppercase tracking-[0.2em] text-[#c79652]">
        {label}
      </p>
    </div>
  );
}

function CakeObject({
  cakeId,
  className,
  compact = false,
}: {
  cakeId: BuilderDraft["cakeId"];
  className?: string;
  compact?: boolean;
}) {
  const cake = getCakeOption(cakeId);
  const ageDigits = ["2", "0"];

  return (
    <div className={cn("relative mx-auto", className)}>
      <span className="absolute inset-x-[8%] bottom-[4%] h-[8%] rounded-full bg-[#e5e7eb]" />
      <span
        className="absolute inset-x-[14%] bottom-[10%] h-[32%] rounded-lg border border-white/12"
        style={{ backgroundColor: cake.base }}
      >
        <span className="absolute inset-x-4 bottom-[24%] flex justify-between">
          {[0, 1, 2, 3].map((dot) => (
            <span key={dot} className="h-1.5 w-1.5 rounded-full bg-white/80" />
          ))}
        </span>
      </span>
      <span
        className="absolute inset-x-[24%] bottom-[42%] h-[22%] rounded-t-lg"
        style={{ backgroundColor: cake.frosting }}
      />
      <span
        className="absolute inset-x-[34%] bottom-[62%] h-[17%] rounded-t-md"
        style={{ backgroundColor: cake.frosting }}
      />
      <span className="absolute left-1/2 bottom-[78%] flex -translate-x-1/2 items-end gap-1.5">
        <span className="h-8 w-2 rounded-sm bg-[repeating-linear-gradient(45deg,#fff_0,#fff_4px,#ff5c9d_4px,#ff5c9d_8px)]" />
        {ageDigits.map((digit) => (
          <span
            key={digit}
            className={cn(
              "relative flex items-center justify-center rounded-md font-black",
              compact ? "h-8 w-6 text-sm" : "h-11 w-8 text-xl",
            )}
            style={{ backgroundColor: "#ffd1e6", color: cake.text }}
          >
            <span className="absolute -top-4 left-1/2 h-4 w-2 -translate-x-1/2 rounded-full bg-[#f59e0b] shadow-[0_0_14px_rgba(245,158,11,0.75)]" />
            {digit}
          </span>
        ))}
        <span className="h-8 w-2 rounded-sm bg-[repeating-linear-gradient(45deg,#fff_0,#fff_4px,#ff5c9d_4px,#ff5c9d_8px)]" />
      </span>
    </div>
  );
}

function WelcomePreview({ draft }: { draft: BuilderDraft }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#ad8844]/70 bg-[#2a1020] text-3xl shadow-[0_0_28px_rgba(255,216,90,0.18)]">
        🧸
      </div>
      <h2 className="text-balance text-[2.05rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.48)]">
        {draft.introTitle}
      </h2>
      <p className="text-sm font-bold leading-5 text-[#d7b26a]">
        {draft.introSubtitle}
      </p>
      <span className="rounded-full border border-[#b98536]/70 bg-black/44 px-7 py-3 text-base font-black text-[#ffe680]">
        Continue ✨
      </span>
    </div>
  );
}

function MemoryPreview({ draft }: { draft: BuilderDraft }) {
  const activeMemory = draft.memories[0];
  const image = getPreviewImage(activeMemory?.previewUrl, activeMemory?.imageUrl);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <h2 className="text-[2rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.48)]">
        Cute Memories 💕
      </h2>
      <div className="relative mt-8 h-64 w-52">
        <span className="absolute inset-0 translate-x-4 rotate-6 rounded-sm bg-[#f0ddea]" />
        <span className="absolute inset-0 translate-x-2 rotate-3 rounded-sm bg-[#fff1f7]" />
        <figure className="absolute inset-0 -rotate-4 rounded-sm bg-[#fffaf0] p-3 pb-14 shadow-[0_26px_58px_rgba(0,0,0,0.5)]">
          <div
            className="h-full w-full bg-[#160914] bg-cover bg-center"
            style={{ backgroundImage: image }}
          />
          <figcaption className="absolute inset-x-3 bottom-4 text-center font-serif text-base italic leading-tight text-[#76553e]">
            {activeMemory?.caption || "A favorite little memory ✨"}
          </figcaption>
        </figure>
      </div>
      <div className="mt-5 flex gap-2">
        {draft.memories.slice(0, 4).map((memory, index) => (
          <span
            key={memory.id}
            className={cn(
              "h-2.5 w-2.5 rounded-full bg-[#7e5530]",
              index === 0 && "bg-[#ffd85a]",
            )}
          />
        ))}
      </div>
      <p className="mt-3 text-[0.68rem] font-bold text-[#c99755]">
        ← swipe, or tap the photo →
      </p>
      <span className="mt-6 rounded-full border border-[#b98536]/70 bg-black/44 px-8 py-3 text-base font-black text-[#ffe680]">
        Next Surprise 🎁
      </span>
    </div>
  );
}

function GamePreview({ draft }: { draft: BuilderDraft }) {
  const image = getPreviewImage(draft.puzzlePreviewUrl, draft.puzzleImageUrl);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <h2 className="text-[1.9rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.48)]">
        Birthday Puzzle 🎂
      </h2>
      <p className="mt-2 text-sm font-bold text-[#d7b26a]">
        Solve to unlock a special message ✨
      </p>
      <div className="mt-5 flex items-end justify-center gap-4">
        <div className="rounded-lg border border-[#865b2b]/75 bg-black/48 px-5 py-4">
          <p className="text-3xl font-black">0</p>
          <p className="mt-1 text-[0.58rem] font-black uppercase tracking-[0.2em] text-[#c79652]">
            Moves
          </p>
        </div>
        <div>
          <div
            className="h-14 w-14 rounded-lg border border-[#b98536]/60 bg-cover bg-center"
            style={{ backgroundImage: image }}
          />
          <p className="mt-2 text-[0.58rem] font-black uppercase tracking-[0.18em] text-[#c79652]">
            Picture
          </p>
        </div>
      </div>
      <div className="mt-5 grid aspect-square w-56 grid-cols-3 overflow-hidden rounded-lg border border-[#b98536]/65 bg-black">
        {Array.from({ length: 9 }, (_, index) => (
          <span
            key={index}
            className={cn("border border-black/80 bg-cover", index === 4 && "bg-black")}
            style={
              index === 4
                ? undefined
                : {
                    backgroundImage: image,
                    backgroundSize: "300% 300%",
                    backgroundPosition: `${(index % 3) * 50}% ${
                      Math.floor(index / 3) * 50
                    }%`,
                  }
            }
          />
        ))}
      </div>
      <span className="mt-6 rounded-full border border-[#b98536]/70 bg-black/44 px-8 py-3 text-base font-black text-[#ffe680]">
        🔀 Shuffle Again
      </span>
    </div>
  );
}

function BalloonPreview({ draft }: { draft: BuilderDraft }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <h2 className="text-balance text-[2rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.48)]">
        Pop the Wishes 🎈
      </h2>
      <p className="mt-2 max-w-[14rem] text-sm font-bold text-[#d7b26a]">
        Tap each balloon to reveal a little wish
      </p>
      <div className="relative mt-8 h-48 w-56">
        {draft.wishes.slice(0, 6).map((wish, index) => (
          <span
            key={`${wish}-${index}`}
            className="absolute flex flex-col items-center"
            style={{
              left: `${12 + (index % 4) * 25}%`,
              top: `${index > 3 ? 42 : index % 2 === 0 ? 2 : 10}%`,
            }}
          >
            <span
              className="h-16 w-12 rounded-[50%_50%_48%_48%] shadow-[inset_10px_8px_16px_rgba(255,255,255,0.55),0_14px_26px_rgba(0,0,0,0.32)]"
              style={{ backgroundColor: balloonColors[index % balloonColors.length] }}
            />
            <span className="h-12 w-px bg-white/35" />
          </span>
        ))}
      </div>
      <span className="rounded-full border border-[#b98536]/70 bg-black/44 px-8 py-3 text-base font-black text-[#c79652]">
        Popped 0/{draft.wishes.length}
      </span>
    </div>
  );
}

function ScratchPreview({ draft }: { draft: BuilderDraft }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <h2 className="text-balance text-[2rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.48)]">
        One Last Surprise ✨
      </h2>
      <p className="mt-2 text-sm font-bold text-[#d7b26a]">
        Scratch the golden card to reveal it
      </p>
      <div className="mt-7 w-full rounded-xl bg-[linear-gradient(135deg,#7c3aed,#e11d8f_48%,#4f9dff)] px-5 py-14 text-center shadow-[0_0_34px_rgba(96,165,250,0.35)]">
        <p className="text-xl font-black text-white">Scratch here 🪙</p>
        <p className="mt-2 text-xs font-bold text-white/75">
          drag your finger across the card
        </p>
      </div>
      <div className="mt-6 h-1 w-52 rounded-full bg-white/12" />
      <p className="mt-5 text-xs font-bold text-[#d7b26a]">
        {draft.surpriseTitle}
      </p>
    </div>
  );
}

function LetterPreview({ draft }: { draft: BuilderDraft }) {
  const paragraphs = draft.letterBody
    .split("\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center">
      <div className="mb-5 text-4xl">💌</div>
      <h2 className="text-balance text-[1.9rem] font-black leading-tight text-[#ffe66f] drop-shadow-[0_0_18px_rgba(255,216,90,0.48)]">
        A Letter Just For You
      </h2>
      <div className="mt-7 w-full rounded-lg border border-[#8b5a29]/70 bg-[#19080d]/74 px-4 py-5 text-left shadow-[0_20px_44px_rgba(0,0,0,0.38)]">
        <p className="font-serif text-xl italic text-[#ffe66f]">
          {draft.letterGreeting}
        </p>
        <div className="mt-4 space-y-3 text-sm font-semibold leading-6 text-[#f2d6a1]">
          {paragraphs.slice(0, 2).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-5 font-serif text-base italic text-[#ffe66f]">
          {draft.letterSignOff}
        </p>
      </div>
      <span className="mt-6 rounded-full border border-[#b98536]/70 bg-black/44 px-6 py-2 text-xs font-black text-[#ffe680]">
        ↻ Watch it again
      </span>
    </div>
  );
}

export { CakeObject, GiftObject };
