import Link from "next/link";
import { Logo } from "./Logo";
import { NavTabs } from "./NavTabs";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="border-b border-slate-100 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70 dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="/tools" className="inline-flex rounded-lg bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700 transition hover:bg-brand-100 dark:bg-slate-800 dark:text-pink-300 dark:hover:bg-slate-700">Explore tools</Link>
          <a href="#how-to" className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 sm:inline-block">How it works</a>
          <ThemeToggle />
        </div>
      </div>
      <NavTabs />
    </header>
  );
}
