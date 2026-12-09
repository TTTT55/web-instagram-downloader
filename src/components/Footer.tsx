import Link from "next/link";
import { Logo } from "./Logo";
import { TOOL_LIST, SITE_NAME } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div><Logo /><p className="mt-3 text-sm leading-relaxed text-slate-500">QuickVideoSaver helps you work with supported social media links, videos, images and everyday files. Use content responsibly and respect creators’ rights.</p></div>
          <div><h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Instagram tools</h3><ul className="mt-3 space-y-2 text-sm">{TOOL_LIST.map(t=><li key={t.mode}><Link href={t.path} className="text-slate-700 hover:text-brand-600 dark:text-slate-300">{t.title}</Link></li>)}</ul></div>
          <div><h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">More tools</h3><ul className="mt-3 space-y-2 text-sm"><li><Link href="/tools" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">Image, text & media toolbox</Link></li><li><Link href="/guides" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">Guides</Link></li><li><Link href="/faq" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">FAQ</Link></li></ul></div>
          <div><h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Company & legal</h3><ul className="mt-3 space-y-2 text-sm"><li><Link href="/about" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">About</Link></li><li><Link href="/privacy" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">Privacy Policy</Link></li><li><Link href="/terms" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">Terms of Service</Link></li><li><Link href="/dmca" className="text-slate-700 hover:text-brand-600 dark:text-slate-300">DMCA / Contact</Link></li></ul></div>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500 dark:border-slate-800">
          <p><strong className="font-semibold text-slate-600 dark:text-slate-300">Disclaimer:</strong> {SITE_NAME} is not affiliated with, endorsed by, or sponsored by Instagram or Meta Platforms, Inc. Instagram is a trademark of Meta Platforms, Inc. Only use social-media content you own or have permission to save, and respect applicable platform terms and creators’ rights. The browser-based file tools process selected files locally on your device.</p>
          <p className="mt-3 text-center">© {year} {SITE_NAME}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
