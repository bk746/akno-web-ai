import { BlogPreview } from "@/components/home/BlogPreview";
import { BotsRail } from "@/components/home/BotsRail";
import { Faq } from "@/components/home/Faq";
import { FeaturesShowcase } from "@/components/home/FeaturesShowcase";
import { Footer } from "@/components/home/Footer";
import { HandShowcase } from "@/components/home/HandShowcase";
import { Hero } from "@/components/home/Hero";
import { MotionVideoSection } from "@/components/home/MotionVideoSection";
import { Navbar } from "@/components/home/Navbar";
import { Pricing } from "@/components/home/Pricing";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <BotsRail />
        <HandShowcase />
        <FeaturesShowcase />
        <Pricing />
        <MotionVideoSection />
        <Faq />
        <BlogPreview />
      </main>
      <Footer />
    </>
  );
}