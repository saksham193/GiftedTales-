"use client";

import { useState } from "react";
import Link from "next/link";
import QRCode from "react-qr-code";
import { Check, Copy, ExternalLink, Mail, MessageCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PublishSuccessDialog({
  url,
  recipientName,
  onClose,
}: {
  url: string;
  recipientName: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const shareText = `I made something special for ${recipientName || "you"} 💌`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`;
  const mailHref = `mailto:?subject=${encodeURIComponent(
    "Something special for you",
  )}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-success-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/72 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-md rounded-3xl border border-[#b98536]/50 bg-[linear-gradient(165deg,#2b1220,#160a12_60%,#0c0609)] p-7 text-center shadow-[0_40px_100px_rgba(0,0,0,0.6),0_0_60px_rgba(216,166,78,0.14)] sm:p-9">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-1.5 text-white/70 transition hover:bg-white/12 hover:text-white"
        >
          <X aria-hidden className="h-4 w-4" />
        </button>

        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#7fe8c9]/50 bg-[#0e2a20] text-[#7fe8c9] shadow-[0_0_28px_rgba(127,232,201,0.35)]">
          <Check aria-hidden className="h-7 w-7" />
        </span>

        <h2
          id="publish-success-title"
          className="mt-4 font-heading text-2xl font-bold text-[#ffe680] sm:text-3xl"
        >
          Your gift is ready! 🎉
        </h2>
        <p className="mt-2 text-sm font-bold text-[#d9c9dd]">
          Share this link or QR code with {recipientName || "them"} to open their journey.
        </p>

        <div className="mx-auto mt-6 flex w-fit items-center justify-center rounded-2xl border border-[#b98536]/40 bg-white p-4 shadow-[0_0_30px_rgba(216,166,78,0.14)]">
          <QRCode value={url} size={168} fgColor="#1a0d16" bgColor="#ffffff" level="M" />
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-full border border-white/12 bg-black/35 py-2 pl-5 pr-2">
          <span className="min-w-0 flex-1 truncate text-left text-sm font-bold text-white">
            {url}
          </span>
          <Button
            type="button"
            onClick={() => void copyLink()}
            className="h-9 shrink-0 rounded-full bg-[#ec1983] px-4 text-xs font-black text-white hover:bg-[#f02c91]"
          >
            {copied ? (
              <Check aria-hidden className="mr-1.5 h-3.5 w-3.5" />
            ) : (
              <Copy aria-hidden className="mr-1.5 h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#25d366]/40 bg-[#0f2b1c] text-sm font-black text-[#7be0a4] transition hover:border-[#25d366]/80"
          >
            <MessageCircle aria-hidden className="h-4 w-4" />
            WhatsApp
          </a>
          <a
            href={mailHref}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/14 bg-white/6 text-sm font-black text-white transition hover:bg-white/10"
          >
            <Mail aria-hidden className="h-4 w-4" />
            Email
          </a>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href={url.replace(/^https?:\/\/[^/]+/, "")}
            target="_blank"
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#b98536]/60 bg-transparent text-sm font-black text-[#ffe680] transition hover:border-[#ffd85a] hover:bg-white/5"
          >
            <ExternalLink aria-hidden className="h-4 w-4" />
            View live gift
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-11 flex-1 rounded-full border-white/14 bg-white/6 text-sm font-black text-white hover:bg-white/10"
          >
            Back to editor
          </Button>
        </div>
      </div>
    </div>
  );
}
