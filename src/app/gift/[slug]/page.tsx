import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GiftExperience } from "@/components/gift/gift-experience";
import { GiftDataError, getPublishedGiftBySlug } from "@/lib/gifts";

export const dynamic = "force-dynamic";

interface GiftPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: GiftPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const gift = await getPublishedGiftBySlug(slug);

    return {
      title: gift ? `A gift for ${gift.recipient.name}` : "Gift not found",
      description: "A private Gifted Tales experience.",
      robots: {
        index: false,
        follow: false,
      },
    };
  } catch (error) {
    if (error instanceof GiftDataError) {
      return {
        title: "Your Special Gift",
        description: "A private Gifted Tales experience.",
        robots: {
          index: false,
          follow: false,
        },
      };
    }

    throw error;
  }
}

export default async function GiftPage({ params }: GiftPageProps) {
  const { slug } = await params;
  const gift = await getPublishedGiftBySlug(slug);

  if (!gift) {
    notFound();
  }

  return <GiftExperience gift={gift} />;
}
