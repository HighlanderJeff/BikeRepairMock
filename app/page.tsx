import Link from "next/link";
import {
  Wrench,
  Clock,
  CheckCircle2,
  MapPin,
  Shield,
  Truck,
  ArrowRight,
  Star,
} from "lucide-react";
import { BIKE_SERVICES } from "@/config/services";
import { BOOKING_FEE_GBP, SERVICE_AREA_GROUPS } from "@/config/serviceAreas";
import { HeroPostcodeForm } from "@/components/HeroPostcodeForm";
import { GlasgowMapIllustration } from "@/components/GlasgowMapIllustration";

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-white to-slate-50 dark:border-slate-800 dark:from-emerald-950/30 dark:via-slate-950 dark:to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                <Truck className="h-3.5 w-3.5" />
                Mobile Bike Workshop — Serving Greater Glasgow
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:leading-[1.1]">
                Bike repairs at your door.{" "}
                <span className="text-emerald-600 dark:text-emerald-400">
                  We come to you.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Skip the queue and avoid lugging a broken bike across town. Our
                fully equipped mobile workshop visits your home, tenement, or
                office anywhere across Glasgow&apos;s covered postcodes.
              </p>

              <HeroPostcodeForm />

              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  £{BOOKING_FEE_GBP} flat call-out fee
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  2-hour arrival windows
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Cytech-trained mechanics
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
                <div className="rounded-2xl bg-slate-900 p-6 text-white dark:bg-slate-950 dark:border dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      Workshop Van Ready
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      GLASGOW
                    </span>
                  </div>

                  {/* Stylized Bike & Wrench SVG */}
                  <svg
                    viewBox="0 0 360 150"
                    className="my-5 w-full h-auto"
                    role="img"
                    aria-label="Illustration of a bicycle serviced by a mobile mechanic"
                  >
                    <line
                      x1="20"
                      y1="128"
                      x2="340"
                      y2="128"
                      stroke="#334155"
                      strokeWidth="2"
                      strokeDasharray="8 6"
                    />
                    <circle
                      cx="105"
                      cy="95"
                      r="32"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="4"
                    />
                    <circle cx="105" cy="95" r="5" fill="#10b981" />
                    <circle
                      cx="245"
                      cy="95"
                      r="32"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="4"
                    />
                    <circle cx="245" cy="95" r="5" fill="#10b981" />
                    <path
                      d="M 105 95 L 160 95 L 205 52 L 138 52 Z M 160 95 L 138 52 M 245 95 L 210 42 L 228 42"
                      fill="none"
                      stroke="#f8fafc"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="126"
                      y1="44"
                      x2="148"
                      y2="44"
                      stroke="#fbbf24"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <line
                      x1="138"
                      y1="52"
                      x2="137"
                      y2="44"
                      stroke="#f8fafc"
                      strokeWidth="3.5"
                    />
                    <circle cx="295" cy="40" r="3" fill="#34d399" />
                    <circle cx="65" cy="48" r="2.5" fill="#fbbf24" />
                  </svg>

                  <div className="grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 text-center">
                    <div>
                      <p className="text-lg font-bold text-white">24</p>
                      <p className="text-[11px] text-slate-400">G-Postcodes</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-emerald-400">
                        £{BOOKING_FEE_GBP}
                      </p>
                      <p className="text-[11px] text-slate-400">Call-Out Fee</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-amber-400 flex items-center justify-center gap-0.5">
                        4.9
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                      </p>
                      <p className="text-[11px] text-slate-400">Local Rating</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border dark:border-emerald-900">
                  <span className="font-medium">
                    Next available slots from tomorrow morning
                  </span>
                  <Link
                    href="/book"
                    className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    View slots →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Simple Mobile Process
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How Clyde Spoke works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: MapPin,
              title: "Check your Glasgow postcode",
              desc: "Enter your postcode to confirm coverage across our 24 Greater Glasgow districts.",
            },
            {
              step: "02",
              icon: Wrench,
              title: "Pick repairs & a 2-hour slot",
              desc: "Choose from transparent fixed-price repairs and reserve a convenient arrival window.",
            },
            {
              step: "03",
              icon: Shield,
              title: "We fix it at your door",
              desc: "Our mechanic arrives in a stocked workshop van and gets you rolling the same day.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                  STEP {item.step}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Transparent Pricing
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Mobile Bike Repair Services
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
                Pay a £{BOOKING_FEE_GBP} booking/call-out fee online to secure
                your mechanic slot. Repair labour and any extra parts are
                settled once your bike is fixed.
              </p>
            </div>
            <Link
              href="/book"
              className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              Book a Repair
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BIKE_SERVICES.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition hover:border-emerald-300 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500/50 dark:hover:bg-slate-800/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {service.category}
                    </span>
                    {service.popular && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                        Popular
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {service.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {service.shortDescription}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                      £{service.priceGbp}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />~{service.durationMinutes} min
                    </span>
                  </div>
                  <Link
                    href={`/book?service=${service.id}`}
                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
                  >
                    Select &amp; Book
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage Area Section */}
      <section id="coverage" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Where We Operate
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Glasgow Postcode Coverage
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Our vans cover central Glasgow, the West End, North, East End,
              Southside, and South West. Out-of-area postcodes are flagged
              instantly in the booking flow.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {SERVICE_AREA_GROUPS.map((group) => (
                <div
                  key={group.region}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {group.region}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {group.neighbourhoods}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {group.codes.map((code) => (
                      <span
                        key={code}
                        className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <GlasgowMapIllustration />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="rounded-3xl bg-slate-900 px-6 py-12 text-center text-white shadow-xl dark:border dark:border-slate-800 dark:bg-slate-900/90 sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Need your bike fixed without leaving home?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Check your Glasgow postcode, pick your repair, and book a 2-hour
            mobile mechanic slot in under two minutes.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Wrench className="h-4 w-4" />
              Book Now — £{BOOKING_FEE_GBP} Call-Out
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700"
            >
              View Admin Demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
