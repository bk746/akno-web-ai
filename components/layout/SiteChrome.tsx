import { Footer } from "@/components/home/Footer";
import { Navbar } from "@/components/home/Navbar";
import type { ReactNode } from "react";

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}