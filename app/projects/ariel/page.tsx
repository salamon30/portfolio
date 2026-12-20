import type { Metadata } from "next";
import ArielClient from "./ArielClient";

export const metadata: Metadata = {
  title: "Project Ariel — Low-Altitude Aerial Detection",
  description:
    "Team project at THD × THI × Fraunhofer IVI: YOLOv8n finds people, bicycles and vehicles in drone video shot at 3–9 m, with 91.8% mAP@0.5 on a held-out test split.",
  openGraph: {
    title: "Project Ariel — Low-Altitude Aerial Detection · Recep Ulaş Uzun",
    description:
      "YOLOv8n finds people, bicycles and vehicles in drone video shot at 3–9 m: 91.8% mAP@0.5, 4.2 ms per image on a T4 GPU.",
    images: [{ url: "/projects/ariel/cover.jpg", width: 987, height: 555 }],
  },
};

export default function ArielPage() {
  return <ArielClient />;
}
