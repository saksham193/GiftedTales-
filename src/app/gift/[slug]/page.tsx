import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DemoGiftScreen } from "@/components/gift/demo-gift-screen";
import { getDemoGiftBySlug } from "@/data/demo-gifts";

export const metadata: Metadata = {
  title: "Your Special Gift",
  robots: {
    index: false,
    follow: false,
  },
};

interface GiftPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function GiftPage({ params }: GiftPageProps) {
  const { slug } = await params;
  const gift = getDemoGiftBySlug(slug);

  if (!gift) {
    notFound();
  }

  return <DemoGiftScreen gift={gift} />;
}