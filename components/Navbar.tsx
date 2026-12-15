import Link from "next/link";
import { Bike, Wrench, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition group-hover:bg-emerald-700">
            <Bike className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Clyde Spoke
            </span>
            <span className="block text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              Glasgow Mobile Bike Mechanic
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
          <Link
            href="/#services"
            className="transition hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Services &amp; Prices
          </Link>
          <Link
            href="/#coverage"
            className="transition hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            Coverage Areas
          </Link>
          <Link
            href="/#how-it-works"
            className="transition hover:text-emerald-700 dark:hover:text-emerald-400"
          >
            How It Works
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ShieldCheck className="h-4 w-4" />
            Admin
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/admin"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 md:hidden"
          >
            Admin
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Wrench className="h-4 w-4" />
            Book Now
          </Link>
        </div>
      </div>
    </header>
  );
}
