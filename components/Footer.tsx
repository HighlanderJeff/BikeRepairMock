import Link from "next/link";
import { Bike, MapPin, Clock, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600">
                <Bike className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight">Clyde Spoke</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Mobile bicycle workshop serving Glasgow homes, flats, and workplaces.
              No hauling your bike to a shop — our equipped van comes straight to your door.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-white">Service Info</h3>
            <p className="flex items-center gap-2 text-slate-400">
              <MapPin className="h-4 w-4 text-emerald-400" />
              Greater Glasgow (G1–G53 covered zones)
            </p>
            <p className="flex items-center gap-2 text-slate-400">
              <Clock className="h-4 w-4 text-emerald-400" />
              Mon–Sun, 08:00 – 18:00 (2-hour arrival windows)
            </p>
            <p className="flex items-center gap-2 text-slate-400">
              <Phone className="h-4 w-4 text-emerald-400" />
              0141 496 0192 (Demo Contact)
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-semibold text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/book" className="text-emerald-400 hover:text-emerald-300 font-medium">
                  Book a Mobile Mechanic
                </Link>
              </li>
              <li>
                <Link href="/#services" className="text-slate-400 hover:text-white">
                  Services &amp; Pricing
                </Link>
              </li>
              <li>
                <Link href="/#coverage" className="text-slate-400 hover:text-white">
                  Glasgow Postcode Coverage
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-slate-400 hover:text-white">
                  Mechanic Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Clyde Spoke Mobile Bike Repair — Glasgow Demo App.</p>
          <p>Demo mode: payments &amp; availability slots are simulated locally.</p>
        </div>
      </div>
    </footer>
  );
}
