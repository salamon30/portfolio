import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Journey",
  description:
    "Roles, education and recognition — a chronological view of the work and study that brought me here.",
  openGraph: {
    title: "Journey · Recep Ulaş Uzun",
    description:
      "Roles, education and recognition — a chronological view of the work and study that brought me here.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Journey · Recep Ulaş Uzun",
    images: ["/opengraph-image"],
  },
};

export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
