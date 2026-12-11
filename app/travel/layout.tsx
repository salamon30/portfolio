import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel",
  description:
    "Fifteen countries across Europe, Türkiye, and Asia — photos and short notes from time spent there.",
  openGraph: {
    title: "Travel · Recep Ulaş Uzun",
    description:
      "Fifteen countries across Europe, Türkiye, and Asia — photos and short notes from time spent there.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Travel · Recep Ulaş Uzun",
    images: ["/opengraph-image"],
  },
};

export default function TravelLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
