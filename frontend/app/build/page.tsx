import type { Metadata } from "next";
import { Build } from "@/components/pages/Build";
import { BUILD_STATS } from "@/lib/content/build";

export const metadata: Metadata = {
  title: "How I built it",
  description: `Three fine-tuned transformers, 12,000 risk factors labelled by Gemma 31B, and ${BUILD_STATS.compute.used} Colab compute units: how Vidura was trained and built.`,
};

export default function Page() {
  return <Build />;
}
