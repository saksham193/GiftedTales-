"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";

import { GiftExperience } from "@/components/gift/gift-experience";
import { getDraftPreviewJourneyStorageKey } from "@/components/gift/journey/journey-storage";
import type { GiftConfig } from "@/types/gift";

export function DraftPreviewShell({ gift }: { gift: GiftConfig }) {
  const [restartVersion, setRestartVersion] = useState(0);
  const progressKey = getDraftPreviewJourneyStorageKey(gift.id);

  function restartPreview() {
    try {
      window.sessionStorage.removeItem(progressKey);
    } catch {
      // Storage can be unavailable in locked-down browsing contexts.
    }

    setRestartVersion((current) => current + 1);
  }

  return (
    <div className="min-h-svh bg-[#050309] text-white">
      <header
        className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#08030d]/88 px-[max(0.85rem,env(safe-area-inset-left))] py-3 shadow-[0_16px_45px_rgba(0,0,0,0.28)] backdrop-blur-xl"
        aria-label="Draft Preview"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#ff65a3]">
              Draft Preview
            </p>
            <p className="mt-1 text-sm font-bold text-[#ffe8f4]">
              Draft preview - only you can view this journey.
            </p>
            <p className="text-xs font-semibold text-white/58">
              {gift.recipient.name} is still unpublished.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2" aria-label="Preview actions">
            <Link
              href={`/admin/gifts/${gift.id}/edit`}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/14 bg-white/8 px-4 text-sm font-black text-white transition hover:border-[#ffd85a]/55 hover:text-[#ffe680] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
            >
              <ArrowLeft aria-hidden className="mr-2 h-4 w-4" />
              Back to editor
            </Link>
            <button
              type="button"
              onClick={restartPreview}
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#b98536]/65 bg-[#130914]/88 px-4 text-sm font-black text-[#ffe680] transition hover:border-[#ffd85a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
            >
              <RotateCcw aria-hidden className="mr-2 h-4 w-4" />
              Restart preview
            </button>
          </nav>
        </div>
      </header>

      <div className="gift-preview-journey-shell pt-[8.75rem] sm:pt-[7.25rem]">
        <GiftExperience
          key={restartVersion}
          gift={gift}
          mode={{
            type: "draft-preview",
            progressKey,
          }}
        />
      </div>
    </div>
  );
}
