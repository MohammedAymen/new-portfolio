"use client";

import { Navbar } from "./navbar";
import { ScrollProgress } from "./scroll-progress";
import { Hero } from "./hero";
import { About } from "./about";
import { Skills } from "./skills";
import { Projects } from "./projects";
import { Experience } from "./experience";
import { Education } from "./education";
import { LeadershipSection } from "./leadership";
import { Contact } from "./contact";
import { Footer } from "./footer";
import { Chatbot } from "@/components/chat/chatbot";

export function PublicSite() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollProgress />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <LeadershipSection />
        <Contact />
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}
