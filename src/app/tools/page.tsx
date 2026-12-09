import type { Metadata } from "next";
import { ExtraTools } from "@/components/ExtraTools";

export const metadata: Metadata = {
  title: "Free Online Image, Text & Media Tools",
  description: "Use free browser-based image compression, image conversion, text analysis, and video and audio metadata tools from QuickVideoSaver.",
  alternates: { canonical: "/tools" },
};

export default function ToolsPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-white px-4 py-12 text-center dark:from-[#251a2c] dark:to-[#0f172a]">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-brand-600">QuickVideoSaver toolbox</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">More useful tools for everyday files</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400">Simple image, text and media utilities that run directly in your browser. Your local files stay on your device.</p>
      </section>
      <ExtraTools />
    </>
  );
}
