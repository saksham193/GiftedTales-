import Link from "next/link";
import { notFound } from "next/navigation";

import { DraftPreviewShell } from "@/components/admin/draft-preview-shell";
import { getOwnedGiftDraftPreview } from "@/lib/gifts";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface DraftPreviewPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function DraftPreviewPage({ params }: DraftPreviewPageProps) {
  const { id } = await params;
  const preview = await getOwnedGiftDraftPreview(id);

  if (!preview.ok && preview.reason === "not_found") {
    notFound();
  }

  if (!preview.ok) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-[#050309] px-5 text-center text-white">
        <section className="max-w-md rounded-2xl border border-white/12 bg-white/[0.06] px-6 py-7 shadow-[0_22px_70px_rgba(0,0,0,0.35)]">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-[#ff65a3]">
            Preview unavailable
          </p>
          <h1 className="mt-3 text-3xl font-black text-[#ffe680]">
            This draft needs a quick look
          </h1>
          <p className="mt-3 text-sm font-semibold leading-6 text-white/70">
            {preview.message}
          </p>
          <Link
            href={`/admin/gifts/${id}/edit`}
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full border border-[#b98536]/70 bg-[#130914] px-5 text-sm font-black text-[#ffe680] transition hover:border-[#ffd85a] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd85a]/80"
          >
            Return to editor
          </Link>
        </section>
      </main>
    );
  }

  return <DraftPreviewShell gift={preview.gift} />;
}
