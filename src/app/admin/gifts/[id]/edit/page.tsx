import { notFound } from "next/navigation";

import { AdminBuilderShell } from "@/components/admin/admin-builder-shell";
import { JourneyBuilder } from "@/components/admin/journey-builder";
import { loadGiftDraft } from "@/lib/gifts/draft-actions";

interface EditGiftDraftPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditGiftDraftPage({
  params,
}: EditGiftDraftPageProps) {
  const { id } = await params;
  const loaded = await loadGiftDraft(id);

  if (!loaded.ok) {
    notFound();
  }

  return (
    <AdminBuilderShell>
      <JourneyBuilder
        initialDraft={loaded.draft}
        initialDraftId={loaded.giftId}
        initialSavedAt={loaded.savedAt}
        initialDraftStep={loaded.draftStep}
      />
    </AdminBuilderShell>
  );
}
