import { WhatYouGet } from "@/components/landing/Bento";
import { FinalCta, WontDo } from "@/components/landing/Closing";
import { Pipeline } from "@/components/landing/Flow";
import { Hero } from "@/components/landing/Hero";
import { IpoMarquee } from "@/components/landing/Marquee";
import { MiniDemo } from "@/components/landing/MiniDemo";
import { StatsStrip } from "@/components/landing/StatsStrip";
import { Chatbot, NewToIpos } from "@/components/landing/Story";

export default function Home() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <NewToIpos />
      <Chatbot />
      <Pipeline />
      <WhatYouGet />
      <MiniDemo />
      <IpoMarquee />
      <WontDo />
      <FinalCta />
    </>
  );
}
