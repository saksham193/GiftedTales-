import { notFound } from "next/navigation";

import { OpeningVisualLab } from "@/components/admin/opening-visual-lab";

export const dynamic = "force-dynamic";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function OpeningVisualLabPage() {
  const isEnabled =
    process.env.NODE_ENV === "development" ||
    process.env.VISUAL_LAB_ENABLED === "true";

  if (!isEnabled) {
    notFound();
  }

  return <OpeningVisualLab />;
}
