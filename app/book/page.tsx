import { Suspense } from "react";
import { BookingFlow } from "@/components/BookingFlow";

export const metadata = {
  title: "Book a Mobile Mechanic | Clyde Spoke Glasgow",
  description:
    "Check your Glasgow postcode, select bicycle repairs, pick a 2-hour window, and book your mobile bike mechanic.",
};

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading booking flow...
        </div>
      }
    >
      <BookingFlow />
    </Suspense>
  );
}
