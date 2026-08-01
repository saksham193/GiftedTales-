"use client";

import Image, { type StaticImageData } from "next/image";
import { useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { RotateCcw, Sparkles } from "lucide-react";

import closedGiftReference from "../../../assets/visual-lab/opening/references/01-approved-closed-gift-box.png";
import openGiftReference from "../../../assets/visual-lab/opening/references/02-approved-open-gift-box.png";
import pinReference from "../../../assets/visual-lab/opening/references/03-approved-pin-unlock.png";
import parchmentReference from "../../../assets/visual-lab/opening/references/04-approved-parchment.png";
import cakeLitReference from "../../../assets/visual-lab/opening/references/05-approved-cake-lit.png";
import cakeBlownReference from "../../../assets/visual-lab/opening/references/06-approved-cake-blown.png";
import { SceneEnvironment } from "@/components/gift/design/scene-environment";
import type { CandleFlamePhase } from "@/components/gift/graphics/animated-cake";
import { CakeSceneView } from "@/components/gift/journey/sections/cake-section";
import { GiftBoxSceneView } from "@/components/gift/journey/sections/gift-box-section";
import { OpeningSceneView } from "@/components/gift/journey/sections/opening-section";
import { PinSceneView } from "@/components/gift/journey/sections/pin-section";
import { CinematicGiftBox } from "@/components/gift/graphics/gift-box/cinematic-gift-box";
import { giftBoxQualityOptions } from "@/components/gift/graphics/gift-box/gift-box-quality";
import type { GiftBoxRenderQuality } from "@/components/gift/graphics/gift-box/gift-box-types";
import type {
  CakeVisualState,
  EnvelopeState,
  GiftBoxObjectState,
  PinLockState,
} from "@/lib/gifts/design/opening-visual-states";
import type { SceneAtmosphere } from "@/lib/gifts/design/scene-atmospheres";
import { giftThemeOptions } from "@/lib/gifts/design/theme-registry";
import type { GiftThemeId } from "@/lib/gifts/design/theme-types";
import { cn } from "@/lib/utils";

const componentOptions = [
  { value: "gift-box", label: "Gift box" },
  { value: "pin", label: "PIN" },
  { value: "parchment", label: "Parchment" },
  { value: "cake", label: "Cake" },
] as const;

type GiftBoxRendererMode = "layered" | "r3f" | "legacy";

const giftBoxRendererOptions = [
  { value: "layered", label: "Layered cinematic production" },
  { value: "r3f", label: "R3F experiment" },
  { value: "legacy", label: "Legacy fallback" },
] as const satisfies readonly {
  value: GiftBoxRendererMode;
  label: string;
}[];

type LabComponent = (typeof componentOptions)[number]["value"];
type ComparisonMode = "side-by-side" | "overlay";

const stateOptions = {
  "gift-box": [
    "closed",
    "inspecting",
    "anticipation",
    "opening",
    "open",
    "reveal-complete",
  ],
  pin: ["idle", "entering", "verifying", "incorrect", "success"],
  parchment: ["sealed", "opening", "opened"],
  cake: [
    "lit",
    "listening",
    "breath-low",
    "breath-high",
    "extinguishing",
    "blown",
  ],
} satisfies Record<LabComponent, readonly string[]>;

const defaultStates = {
  "gift-box": "closed",
  pin: "idle",
  parchment: "opened",
  cake: "lit",
} satisfies Record<LabComponent, string>;

const viewportOptions = [
  { value: "390x844", label: "390 x 844", width: 390, height: 844 },
  { value: "430x932", label: "430 x 932", width: 430, height: 932 },
  { value: "1366x768", label: "1366 x 768", width: 1366, height: 768 },
  { value: "1440x900", label: "1440 x 900", width: 1440, height: 900 },
  { value: "1920x1080", label: "1920 x 1080", width: 1920, height: 1080 },
] as const;

const defaultFixture = {
  recipientName: "Cutiepie",
  creatorName: "Your Creator",
  birthday: "2004-01-01",
  pinHint: "Our special date",
  wishText: "Made with love, just for you",
  revealMessage: "Someone made this just for you.",
  openingTitle: "There's something special I want to tell you...",
  openingMessage: "that's why I made something special for you...",
  blownCakeMessage: "Your wish is always special to me",
};

type FixtureFields = typeof defaultFixture;

const fieldLabels = [
  ["recipientName", "Recipient name"],
  ["creatorName", "Creator name"],
  ["birthday", "Birthday"],
  ["pinHint", "PIN hint"],
  ["wishText", "Wish text"],
  ["openingTitle", "Opening title"],
  ["openingMessage", "Opening message"],
  ["blownCakeMessage", "Blown-cake message"],
] as const satisfies readonly [keyof FixtureFields, string][];

function referenceFor(
  component: LabComponent,
  state: string,
): { image: StaticImageData; alt: string } {
  if (component === "gift-box") {
    return state === "closed" ||
      state === "inspecting" ||
      state === "anticipation"
      ? {
          image: closedGiftReference,
          alt: "Approved closed gift-box reference",
        }
      : {
          image: openGiftReference,
          alt: "Approved open gift-box reference",
        };
  }

  if (component === "pin") {
    return { image: pinReference, alt: "Approved PIN unlock reference" };
  }

  if (component === "parchment") {
    return {
      image: parchmentReference,
      alt: "Approved parchment introduction reference",
    };
  }

  return state === "blown"
    ? {
        image: cakeBlownReference,
        alt: "Approved blown birthday cake reference",
      }
    : {
        image: cakeLitReference,
        alt: "Approved lit birthday cake reference",
      };
}

function atmosphereFor(component: LabComponent): SceneAtmosphere {
  if (component === "pin") {
    return "unlock";
  }

  if (component === "parchment") {
    return "parchment";
  }

  if (component === "cake") {
    return "cake";
  }

  return "gift";
}

function giftBoxStateFor(state: string): GiftBoxObjectState {
  if (state === "inspecting") {
    return "inspect";
  }

  if (state === "anticipation") {
    return "anticipation";
  }

  if (state === "opening") {
    return "opening";
  }

  if (state === "open") {
    return "open";
  }

  if (state === "reveal-complete") {
    return "revealed";
  }

  return "idle";
}

function pinStateFor(state: string): PinLockState {
  if (state === "entering") {
    return "typing";
  }

  if (state === "verifying") {
    return "verifying";
  }

  if (state === "incorrect") {
    return "incorrect";
  }

  if (state === "success") {
    return "unlocked";
  }

  return "locked";
}

function pinEntryFor(state: string, labEntry: string) {
  if (labEntry) {
    return labEntry;
  }

  if (state === "verifying" || state === "success") {
    return "1901";
  }

  if (state === "incorrect") {
    return "1234";
  }

  if (state === "entering") {
    return "19";
  }

  return "";
}

function envelopeStateFor(state: string): EnvelopeState {
  if (state === "sealed") {
    return "sealed";
  }

  if (state === "opening") {
    return "opening";
  }

  return "open";
}

function cakeStateFor(state: string): {
  visualState: CakeVisualState;
  phase: CandleFlamePhase;
  inputLevel: number;
  micState: "idle" | "requesting" | "listening" | "denied" | "unsupported";
} {
  if (state === "blown") {
    return {
      visualState: "blown",
      phase: "blown",
      inputLevel: 0,
      micState: "idle",
    };
  }

  if (state === "extinguishing") {
    return {
      visualState: "extinguishing",
      phase: "extinguishing",
      inputLevel: 1,
      micState: "listening",
    };
  }

  if (state === "breath-high") {
    return {
      visualState: "reacting",
      phase: "lit",
      inputLevel: 0.86,
      micState: "listening",
    };
  }

  if (state === "breath-low") {
    return {
      visualState: "reacting",
      phase: "lit",
      inputLevel: 0.34,
      micState: "listening",
    };
  }

  if (state === "listening") {
    return {
      visualState: "listening",
      phase: "lit",
      inputLevel: 0.14,
      micState: "listening",
    };
  }

  return {
    visualState: "lit",
    phase: "lit",
    inputLevel: 0,
    micState: "idle",
  };
}

function calculateAge(birthday: string) {
  const birth = new Date(`${birthday}T00:00:00`);

  if (Number.isNaN(birth.getTime())) {
    return "22";
  }

  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const birthdayThisYear = new Date(
    now.getFullYear(),
    birth.getMonth(),
    birth.getDate(),
  );

  if (now < birthdayThisYear) {
    years -= 1;
  }

  return String(Math.max(0, years));
}

function ControlLabel({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2 text-xs font-black uppercase tracking-[0.18em] text-[#e9c47d]/70">
      <span>{label}</span>
      {children}
    </label>
  );
}

function controlClassName(className?: string) {
  return cn(
    "h-11 rounded-xl border border-[#d8a64e]/28 bg-[#130814] px-3 text-sm font-bold text-[#fff3e5] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] outline-none transition focus-visible:border-[#f0c875] focus-visible:ring-2 focus-visible:ring-[#f0c875]/45",
    className,
  );
}

export function OpeningVisualLab() {
  const [component, setComponent] = useState<LabComponent>("gift-box");
  const [stateByComponent, setStateByComponent] =
    useState<Record<LabComponent, string>>(defaultStates);
  const [themeId, setThemeId] = useState<GiftThemeId>("classic");
  const [viewportValue, setViewportValue] = useState("390x844");
  const [comparisonMode, setComparisonMode] =
    useState<ComparisonMode>("side-by-side");
  const [referenceOpacity, setReferenceOpacity] = useState(0.78);
  const [giftBoxRenderer, setGiftBoxRenderer] =
    useState<GiftBoxRendererMode>("layered");
  const [giftBoxQuality, setGiftBoxQuality] =
    useState<GiftBoxRenderQuality>("medium");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fixture, setFixture] = useState<FixtureFields>(defaultFixture);
  const [replayKey, setReplayKey] = useState(0);
  const [pinEntry, setPinEntry] = useState("");

  const state = stateByComponent[component];
  const viewport =
    viewportOptions.find((option) => option.value === viewportValue) ??
    viewportOptions[0];
  const reference = referenceFor(component, state);
  const atmosphere = atmosphereFor(component);
  const giftBoxVisualState = giftBoxStateFor(state);
  const calculatedAge = useMemo(
    () => calculateAge(fixture.birthday),
    [fixture.birthday],
  );

  function setActiveState(nextState: string) {
    setStateByComponent((current) => ({
      ...current,
      [component]: nextState,
    }));
    setPinEntry("");
    setReplayKey((current) => current + 1);
  }

  function resetLab() {
    setStateByComponent(defaultStates);
    setFixture(defaultFixture);
    setThemeId("classic");
    setViewportValue("390x844");
    setComparisonMode("side-by-side");
    setReferenceOpacity(0.78);
    setGiftBoxRenderer("layered");
    setGiftBoxQuality("medium");
    setReducedMotion(false);
    setPinEntry("");
    setReplayKey((current) => current + 1);
  }

  const livePreview = (
    <div
      key={`${component}-${state}-${themeId}-${giftBoxRenderer}-${giftBoxQuality}-${replayKey}`}
      className="relative mx-auto overflow-hidden rounded-[1.4rem] border border-[#d8a64e]/34 bg-[#050309]"
      style={
        {
          width: `${viewport.width}px`,
          height: `${viewport.height}px`,
          "--gift-experience-min-height": `${viewport.height}px`,
        } as CSSProperties
      }
    >
      <SceneEnvironment
        atmosphere={atmosphere}
        reducedMotion={reducedMotion}
        themeId={themeId}
        className="h-full min-h-0"
      >
        <div className="relative z-10 flex h-full w-full items-center justify-center overflow-hidden p-3">
          {component === "gift-box" ? (
            <GiftBoxSceneView
              state={giftBoxVisualState}
              title="A surprise awaits you..."
              subtitle="Someone made this just for you."
              instruction="Tap the gift to open"
              buttonLabel="Unlock the surprise"
              primaryWish={fixture.wishText}
              revealMessage={fixture.revealMessage}
              reducedMotion={reducedMotion}
              titleId="lab-gift-box-title"
              themeId={themeId}
              hero={
                giftBoxRenderer === "layered" ? undefined : (
                  <CinematicGiftBox
                    state={giftBoxVisualState}
                    primaryWish={fixture.wishText}
                    revealMessage={fixture.revealMessage}
                    reducedMotion={reducedMotion}
                    themeId={themeId}
                    quality={
                      giftBoxRenderer === "legacy" ? "fallback" : giftBoxQuality
                    }
                    titleId="lab-gift-box-title"
                    instructionId="lab-gift-box-title-instruction"
                    onOpen={() => setActiveState("opening")}
                  />
                )
              }
              onOpen={() => setActiveState("opening")}
              onContinue={() => setActiveState("reveal-complete")}
            />
          ) : null}
          {component === "pin" ? (
            <PinSceneView
              title="Unlock your surprise"
              subtitle="Enter the secret code to continue"
              hint={fixture.pinHint}
              entered={pinEntryFor(state, pinEntry)}
              pinLength={4}
              state={pinStateFor(state)}
              successMessage="Unlocked."
              reducedMotion={reducedMotion}
              titleId="lab-pin-title"
              onDigit={(digit) => {
                setStateByComponent((current) => ({
                  ...current,
                  pin: "entering",
                }));
                setPinEntry((current) => `${current}${digit}`.slice(0, 4));
              }}
              onDelete={() =>
                setPinEntry((current) => current.slice(0, Math.max(0, current.length - 1)))
              }
              onSubmit={() => setActiveState("verifying")}
            />
          ) : null}
          {component === "parchment" ? (
            <OpeningSceneView
              title={fixture.openingTitle}
              message={fixture.openingMessage}
              senderName={fixture.creatorName}
              eyebrow="Someone made this for you"
              buttonLabel="Continue"
              state={envelopeStateFor(state)}
              reducedMotion={reducedMotion}
              titleId="lab-parchment-title"
              onContinue={() => setActiveState("opened")}
            />
          ) : null}
          {component === "cake" ? (
            <CakeSceneView
              title="Make a wish..."
              subtitle="The World Has Been Better Since ❤️"
              phase={cakeStateFor(state).phase}
              wobbleKey={0}
              inputLevel={cakeStateFor(state).inputLevel}
              micState={cakeStateFor(state).micState}
              tapInstruction="Tap the cake to blow the candles 🎂"
              blownMessage={fixture.blownCakeMessage}
              buttonLabel="See Our Memories 🌸"
              years={Number(calculatedAge) || null}
              days={null}
              hours={null}
              minutes={null}
              cakeId="classic-pink"
              ageDigits={String(calculatedAge || 22).split("")}
              reducedMotion={reducedMotion}
              titleId="lab-cake-title"
              onCakeClick={() => setActiveState("blown")}
              onMicClick={() => setActiveState("listening")}
              onRelight={() => setActiveState("lit")}
              onContinue={() => setActiveState("blown")}
            />
          ) : null}
        </div>
      </SceneEnvironment>
    </div>
  );

  const referencePreview = (
    <div
      className="relative mx-auto overflow-hidden rounded-[1.4rem] border border-[#d8a64e]/34 bg-[#050309]"
      style={{
        width: `${viewport.width}px`,
        height: `${viewport.height}px`,
      }}
    >
      <Image
        src={reference.image}
        alt={reference.alt}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-contain"
        style={{ opacity: referenceOpacity }}
        priority={component === "gift-box"}
      />
    </div>
  );

  return (
    <main className="min-h-svh overflow-x-hidden bg-[#050309] px-4 py-6 text-[#fff3e5] sm:px-6 lg:px-8">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(217,79,130,0.2),transparent_28%),radial-gradient(circle_at_78%_16%,rgba(216,166,78,0.16),transparent_26%),linear-gradient(180deg,#050309,#120711_54%,#260914)]"
      />
      <div className="relative mx-auto max-w-[112rem]">
        <header className="flex flex-col gap-4 border-b border-[#d8a64e]/18 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.28em] text-[#ff78ad]">
              Visual Laboratory
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold leading-tight text-[#ffe0a2] sm:text-5xl">
              Opening Flow Components
            </h1>
            <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-[#d9b6a7]">
              Lab-only comparison for approved references and live production
              views. It does not save drafts, verify real PINs, or request the
              microphone.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#d8a64e]/34 bg-[#140814] px-4 text-sm font-black text-[#ffe0a2] transition hover:border-[#f0c875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c875]/60"
              onClick={() => setReplayKey((current) => current + 1)}
            >
              <Sparkles aria-hidden className="h-4 w-4" />
              Replay
            </button>
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#d8a64e]/34 bg-[#140814] px-4 text-sm font-black text-[#ffe0a2] transition hover:border-[#f0c875] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c875]/60"
              onClick={resetLab}
            >
              <RotateCcw aria-hidden className="h-4 w-4" />
              Reset
            </button>
          </div>
        </header>

        <section className="mt-5 grid gap-4 rounded-[1.25rem] border border-[#d8a64e]/22 bg-[#120713]/78 p-4 shadow-[0_24px_70px_rgba(0,0,0,0.28)] backdrop-blur-md md:grid-cols-2 xl:grid-cols-4">
          <ControlLabel label="Component">
            <select
              value={component}
              className={controlClassName()}
              onChange={(event) => {
                setComponent(event.target.value as LabComponent);
                setPinEntry("");
              }}
            >
              {componentOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </ControlLabel>
          <ControlLabel label="State">
            <select
              value={state}
              className={controlClassName()}
              onChange={(event) => setActiveState(event.target.value)}
            >
              {stateOptions[component].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </ControlLabel>
          <ControlLabel label="Theme">
            <select
              value={themeId}
              className={controlClassName()}
              onChange={(event) => setThemeId(event.target.value as GiftThemeId)}
            >
              {giftThemeOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </ControlLabel>
          <ControlLabel label="Viewport">
            <select
              value={viewportValue}
              className={controlClassName()}
              onChange={(event) => setViewportValue(event.target.value)}
            >
              {viewportOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </ControlLabel>
          <ControlLabel label="Compare">
            <select
              value={comparisonMode}
              className={controlClassName()}
              onChange={(event) =>
                setComparisonMode(event.target.value as ComparisonMode)
              }
            >
              <option value="side-by-side">Side by side</option>
              <option value="overlay">Overlay</option>
            </select>
          </ControlLabel>
          <ControlLabel label="Reference opacity">
            <input
              type="range"
              min="0.15"
              max="1"
              step="0.05"
              value={referenceOpacity}
              className="h-11 accent-[#d8a64e]"
              onChange={(event) =>
                setReferenceOpacity(Number(event.target.value))
              }
            />
          </ControlLabel>
          <ControlLabel label="Gift-box renderer">
            <select
              value={giftBoxRenderer}
              className={controlClassName()}
              onChange={(event) =>
                setGiftBoxRenderer(event.target.value as GiftBoxRendererMode)
              }
            >
              {giftBoxRendererOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </ControlLabel>
          <ControlLabel label="R3F quality">
            <select
              value={giftBoxQuality}
              className={controlClassName(
                giftBoxRenderer === "r3f" ? undefined : "opacity-55",
              )}
              disabled={giftBoxRenderer !== "r3f"}
              onChange={(event) =>
                setGiftBoxQuality(event.target.value as GiftBoxRenderQuality)
              }
            >
              {giftBoxQualityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </ControlLabel>
          <label className="flex min-h-11 items-center gap-3 rounded-xl border border-[#d8a64e]/22 bg-[#130814] px-3 text-sm font-bold text-[#fff3e5]">
            <input
              type="checkbox"
              checked={reducedMotion}
              className="h-5 w-5 accent-[#d8a64e]"
              onChange={(event) => setReducedMotion(event.target.checked)}
            />
            Reduced motion
          </label>
          <p className="flex min-h-11 items-center rounded-xl border border-[#d8a64e]/18 bg-[#0d060d] px-3 text-sm font-bold text-[#d9b6a7]">
            Calculated age: {calculatedAge}
          </p>
        </section>

        <section className="mt-5 grid gap-4 rounded-[1.25rem] border border-[#d8a64e]/18 bg-[#0d060d]/76 p-4 md:grid-cols-2 xl:grid-cols-4">
          {fieldLabels.map(([field, label]) => (
            <ControlLabel key={field} label={label}>
              <input
                type={field === "birthday" ? "date" : "text"}
                value={fixture[field]}
                className={controlClassName()}
                onChange={(event) =>
                  setFixture((current) => ({
                    ...current,
                    [field]: event.target.value,
                  }))
                }
              />
            </ControlLabel>
          ))}
        </section>

        {comparisonMode === "overlay" ? (
          <section className="mt-6 overflow-auto rounded-[1.5rem] border border-[#d8a64e]/18 bg-black/30 p-4">
            <div className="relative mx-auto" style={{ width: viewport.width }}>
              {livePreview}
              <div
                aria-label="Approved reference overlay"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.4rem]"
                style={{ opacity: referenceOpacity }}
              >
                <Image
                  src={reference.image}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-contain"
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="mt-6 grid gap-5 xl:grid-cols-2">
            <article className="min-w-0 overflow-auto rounded-[1.5rem] border border-[#d8a64e]/18 bg-black/30 p-4">
              <h2 className="mb-3 text-sm font-black uppercase tracking-[0.2em] text-[#e9c47d]/70">
                Approved Reference
              </h2>
              {referencePreview}
            </article>
            <article className="min-w-0 overflow-auto rounded-[1.5rem] border border-[#d8a64e]/18 bg-black/30 p-4">
              <h2 className="mb-3 text-sm font-black uppercase tracking-[0.2em] text-[#e9c47d]/70">
                Live Component
              </h2>
              {livePreview}
            </article>
          </section>
        )}
      </div>
    </main>
  );
}
