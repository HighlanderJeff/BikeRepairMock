"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, ArrowRight, AlertCircle } from "lucide-react";
import { checkPostcodeCoverage } from "@/config/serviceAreas";

export function HeroPostcodeForm() {
  const router = useRouter();
  const [postcode, setPostcode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = checkPostcodeCoverage(postcode);
    if (!result.validFormat) {
      setError(result.error ?? "Please enter a valid UK postcode.");
      return;
    }
    setError(null);
    router.push(`/book?postcode=${encodeURIComponent(result.normalized)}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 max-w-lg">
      <label htmlFor="hero-postcode" className="sr-only">
        Enter your Glasgow postcode
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            id="hero-postcode"
            type="text"
            value={postcode}
            onChange={(e) => {
              setPostcode(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Enter postcode (e.g. G12 8QQ)"
            className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 cursor-pointer"
        >
          Check &amp; Book
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      {error ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Try{" "}
          <button
            type="button"
            onClick={() => setPostcode("G12 8QQ")}
            className="underline hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
          >
            G12 8QQ
          </button>{" "}
          (covered) or{" "}
          <button
            type="button"
            onClick={() => setPostcode("EH1 1YZ")}
            className="underline hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer"
          >
            EH1 1YZ
          </button>{" "}
          (outside area).
        </p>
      )}
    </form>
  );
}
