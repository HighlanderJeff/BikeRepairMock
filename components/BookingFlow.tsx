"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  MapPin,
  Wrench,
  Calendar,
  User,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Lock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  BOOKING_FEE_GBP,
  SERVICE_AREA_GROUPS,
  checkPostcodeCoverage,
  type PostcodeCheckResult,
} from "@/config/serviceAreas";
import { BIKE_SERVICES } from "@/config/services";
import type { Booking, CustomerDetails, DaySlots } from "@/lib/types";

const STEPS = [
  { id: 1, label: "Postcode", icon: MapPin },
  { id: 2, label: "Services", icon: Wrench },
  { id: 3, label: "Date & Time", icon: Calendar },
  { id: 4, label: "Your Details", icon: User },
  { id: 5, label: "Booking Fee", icon: CreditCard },
  { id: 6, label: "Confirmed", icon: CheckCircle2 },
] as const;

export function BookingFlow() {
  const searchParams = useSearchParams();
  const initialPostcode = searchParams.get("postcode") ?? "";
  const initialService = searchParams.get("service") ?? "";

  const [step, setStep] = useState<number>(1);

  // Step 1: Postcode
  const [postcodeInput, setPostcodeInput] = useState(initialPostcode);
  const [postcodeResult, setPostcodeResult] =
    useState<PostcodeCheckResult | null>(() =>
      initialPostcode ? checkPostcodeCoverage(initialPostcode) : null
    );

  // Step 2: Services
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(() =>
    initialService && BIKE_SERVICES.some((s) => s.id === initialService)
      ? [initialService]
      : []
  );

  // Step 3: Slots
  const [days, setDays] = useState<DaySlots[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");

  // Step 4: Customer Details
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  });
  const [customerError, setCustomerError] = useState<string | null>(null);

  // Step 5: Mock Payment
  const [cardName, setCardName] = useState("Demo Rider");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("08/29");
  const [cardCvc, setCardCvc] = useState("123");
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Step 6: Confirmation
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Load slots on mount
  useEffect(() => {
    let active = true;
    async function loadSlots() {
      setLoadingSlots(true);
      setSlotsError(null);
      try {
        const res = await fetch("/api/slots", { cache: "no-store" });
        if (!res.ok) throw new Error("Could not load available slots.");
        const data = (await res.json()) as { days: DaySlots[] };
        if (!active) return;
        setDays(data.days);
        if (data.days.length > 0 && !selectedDate) {
          setSelectedDate(data.days[0].date);
        }
      } catch (err) {
        if (!active) return;
        setSlotsError(
          err instanceof Error ? err.message : "Failed to load time slots."
        );
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedServices = useMemo(
    () => BIKE_SERVICES.filter((s) => selectedServiceIds.includes(s.id)),
    [selectedServiceIds]
  );

  const servicesTotal = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.priceGbp, 0),
    [selectedServices]
  );

  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0),
    [selectedServices]
  );

  const activeDay = useMemo(
    () => days.find((d) => d.date === selectedDate) ?? days[0],
    [days, selectedDate]
  );

  function handleCheckPostcode(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const res = checkPostcodeCoverage(postcodeInput);
    setPostcodeResult(res);
    if (res.validFormat && res.inServiceArea) {
      setPostcodeInput(res.normalized);
    }
  }

  function handleProceedFromPostcode() {
    const res = checkPostcodeCoverage(postcodeInput);
    setPostcodeResult(res);
    if (res.validFormat && res.inServiceArea) {
      setPostcodeInput(res.normalized);
      setStep(2);
    }
  }

  function toggleService(id: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleProceedFromDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!customer.name.trim()) {
      setCustomerError("Please enter your full name.");
      return;
    }
    if (!customer.phone.trim() || customer.phone.trim().length < 7) {
      setCustomerError("Please enter a valid phone number.");
      return;
    }
    if (
      !customer.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())
    ) {
      setCustomerError("Please enter a valid email address.");
      return;
    }
    if (!customer.address.trim()) {
      setCustomerError("Please enter your street address or flat number.");
      return;
    }
    setCustomerError(null);
    if (cardName === "Demo Rider" && customer.name.trim()) {
      setCardName(customer.name.trim());
    }
    setStep(5);
  }

  async function handleMockPayment(e: React.FormEvent) {
    e.preventDefault();
    setPaymentError(null);
    setIsPaying(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 750));

      const digitsOnly = cardNumber.replace(/\D/g, "");
      const last4 = digitsOnly.slice(-4) || "4242";

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postcode: postcodeResult?.normalized || postcodeInput,
          serviceIds: selectedServiceIds,
          date: selectedDate,
          timeSlot: selectedTimeSlot,
          customer,
          paymentMethodLast4: last4,
        }),
      });

      const data = (await res.json()) as {
        booking?: Booking;
        error?: string;
      };

      if (!res.ok || !data.booking) {
        throw new Error(data.error ?? "Could not complete booking.");
      }

      setConfirmedBooking(data.booking);
      setStep(6);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Payment simulation failed."
      );
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-emerald-700 dark:text-slate-400 dark:hover:text-emerald-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Clyde Spoke
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Book a Mobile Bike Mechanic
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          We come to your Glasgow home or workplace. Complete the steps below to
          reserve your 2-hour window.
        </p>
      </div>

      {/* Stepper */}
      <nav aria-label="Booking progress" className="mb-8">
        <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isCompleted = step > s.id;
            const isCurrent = step === s.id;
            return (
              <li
                key={s.id}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                  isCurrent
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : isCompleted
                      ? "border-emerald-200 bg-white text-emerald-700 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-400"
                      : "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-500"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {s.id}. {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Main Step Panel */}
        <div className={step === 6 ? "lg:col-span-12" : "lg:col-span-8"}>
          {/* STEP 1: POSTCODE */}
          {step === 1 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                1. Check your Glasgow postcode
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Enter a full UK postcode so we can verify our mobile workshop
                van covers your area.
              </p>

              <form
                onSubmit={handleCheckPostcode}
                className="mt-6 flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={postcodeInput}
                    onChange={(e) => {
                      setPostcodeInput(e.target.value);
                      if (postcodeResult) setPostcodeResult(null);
                    }}
                    placeholder="e.g. G12 8QQ or G41 3AB"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-sm font-medium uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 cursor-pointer"
                >
                  Check Postcode
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Quick test:</span>
                {["G12 8QQ", "G41 3AB", "G3 8EX", "EH1 1YZ", "PA1 1AA"].map(
                  (sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => {
                        setPostcodeInput(sample);
                        setPostcodeResult(checkPostcodeCoverage(sample));
                      }}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/60 cursor-pointer"
                    >
                      {sample}
                    </button>
                  )
                )}
              </div>

              {/* Validation result */}
              {postcodeResult && postcodeResult.inServiceArea && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950/50">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                        Great news — we cover {postcodeResult.normalized}!
                      </p>
                      <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                        Service zone: <strong>{postcodeResult.areaLabel}</strong>
                        . Standard £{BOOKING_FEE_GBP} mobile call-out fee
                        applies.
                      </p>
                      <button
                        type="button"
                        onClick={handleProceedFromPostcode}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 cursor-pointer"
                      >
                        Continue to Services
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {postcodeResult && !postcodeResult.validFormat && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex items-start gap-2.5 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                  <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Invalid UK postcode format</p>
                    <p className="mt-0.5 text-xs">{postcodeResult.error}</p>
                  </div>
                </div>
              )}

              {postcodeResult &&
                postcodeResult.validFormat &&
                !postcodeResult.inServiceArea && (
                  <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/40">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-bold text-amber-950 dark:text-amber-200">
                          Sorry, outside our service area
                        </p>
                        <p className="mt-1 text-xs text-amber-900 dark:text-amber-300">
                          {postcodeResult.error} We currently serve the
                          following Glasgow postcode districts:
                        </p>
                        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                          {SERVICE_AREA_GROUPS.map((group) => (
                            <div
                              key={group.region}
                              className="rounded-lg border border-amber-200 bg-white/80 p-3 dark:border-amber-900/70 dark:bg-slate-900/80"
                            >
                              <p className="text-xs font-bold text-slate-900 dark:text-white">
                                {group.region}
                              </p>
                              <p className="mt-1 font-mono text-xs text-emerald-800 dark:text-emerald-400">
                                {group.codes.join(", ")}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* STEP 2: SERVICE SELECTION */}
          {step === 2 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    2. Choose your repair service(s)
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Select one or more services. You can combine quick fixes
                    with a tune-up in a single visit.
                  </p>
                </div>
                <span className="hidden sm:inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  {selectedServiceIds.length} selected
                </span>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {BIKE_SERVICES.map((service) => {
                  const selected = selectedServiceIds.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => toggleService(service.id)}
                      className={`text-left rounded-xl border p-4 transition cursor-pointer ${
                        selected
                          ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-950/50"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-slate-700 dark:hover:bg-slate-800/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            {service.category}
                          </span>
                          <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                            {service.name}
                          </h3>
                        </div>
                        <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400 shrink-0">
                          £{service.priceGbp}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {service.shortDescription}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5" />~
                          {service.durationMinutes} mins
                        </span>
                        <span
                          className={`font-semibold ${
                            selected
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {selected ? "✓ Selected" : "+ Add"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={selectedServiceIds.length === 0}
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  Choose Date &amp; Time
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DATE & TIME SLOT PICKER */}
          {step === 3 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                3. Pick a date &amp; 2-hour arrival window
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Showing live mock availability for the next 14 days in{" "}
                <strong className="text-slate-900 dark:text-white">
                  {postcodeResult?.areaLabel || postcodeInput}
                </strong>
                .
              </p>

              {loadingSlots && (
                <div className="mt-8 flex items-center justify-center gap-2 py-12 text-sm text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                  Loading available Glasgow mechanic slots...
                </div>
              )}

              {slotsError && (
                <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                  {slotsError}
                </div>
              )}

              {!loadingSlots && days.length > 0 && (
                <>
                  {/* Day selector */}
                  <div className="mt-6">
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Select a Day (Next 14 Days)
                    </p>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                      {days.map((day) => {
                        const isSelected = day.date === activeDay?.date;
                        const openSlots = day.slots.filter(
                          (s) => s.available
                        ).length;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onClick={() => {
                              setSelectedDate(day.date);
                              setSelectedTimeSlot("");
                            }}
                            className={`flex flex-col items-center rounded-xl border py-2.5 px-1 transition cursor-pointer ${
                              isSelected
                                ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                                : "border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/40"
                            }`}
                          >
                            <span
                              className={`text-[11px] font-medium ${
                                isSelected
                                  ? "text-emerald-100"
                                  : "text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {day.dayName}
                            </span>
                            <span className="text-base font-bold leading-tight">
                              {day.dayNumber}
                            </span>
                            <span
                              className={`text-[10px] ${
                                isSelected
                                  ? "text-emerald-100"
                                  : "text-slate-400 dark:text-slate-500"
                              }`}
                            >
                              {day.monthShort} · {openSlots} open
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Time windows */}
                  {activeDay && (
                    <div className="mt-6">
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        2-Hour Windows for {activeDay.fullLabel}
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {activeDay.slots.map((slot) => {
                          const isChosen =
                            selectedDate === activeDay.date &&
                            selectedTimeSlot === slot.label;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              disabled={!slot.available}
                              onClick={() => {
                                setSelectedDate(activeDay.date);
                                setSelectedTimeSlot(slot.label);
                              }}
                              className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                                !slot.available
                                  ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-600"
                                  : isChosen
                                    ? "border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200 cursor-pointer"
                                    : "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/30 cursor-pointer"
                              }`}
                            >
                              <span className="inline-flex items-center gap-2">
                                <Clock className="h-4 w-4" />
                                {slot.label}
                              </span>
                              <span className="text-xs font-medium no-underline">
                                {!slot.available
                                  ? slot.reason === "booked"
                                    ? "Booked"
                                    : "Unavailable"
                                  : isChosen
                                    ? "Selected"
                                    : "Available"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  disabled={!selectedDate || !selectedTimeSlot}
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  Enter Your Details
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CUSTOMER DETAILS */}
          {step === 4 && (
            <form
              onSubmit={handleProceedFromDetails}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                4. Your details &amp; bike notes
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Tell our mechanic where to meet you and what&apos;s going on
                with your bike.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer({ ...customer, name: e.target.value })
                    }
                    placeholder="e.g. Kirsty Campbell"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) =>
                      setCustomer({ ...customer, phone: e.target.value })
                    }
                    placeholder="07700 900123"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={customer.email}
                    onChange={(e) =>
                      setCustomer({ ...customer, email: e.target.value })
                    }
                    placeholder="kirsty@example.co.uk"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Street Address / Flat &amp; Entry Details *
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      required
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer({ ...customer, address: e.target.value })
                      }
                      placeholder="e.g. Flat 1/2, 24 Great Western Road, Glasgow"
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    <span className="inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 font-mono text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {postcodeResult?.normalized || postcodeInput}
                    </span>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Bike Model &amp; Issue Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={customer.notes}
                    onChange={(e) =>
                      setCustomer({ ...customer, notes: e.target.value })
                    }
                    placeholder="e.g. Trek FX2 hybrid, rear tyre flat (Presta valve), gears clicking in 4th..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {customerError && (
                <p className="mt-4 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {customerError}
                </p>
              )}

              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 cursor-pointer"
                >
                  Proceed to Booking Fee
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 5: MOCK PAYMENT */}
          {step === 5 && (
            <form
              onSubmit={handleMockPayment}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    5. Pay £{BOOKING_FEE_GBP} call-out booking fee
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Secures your mechanic and 2-hour arrival window. Estimated
                    repair balance (£{servicesTotal}) is payable on-site after
                    completion.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 shrink-0">
                  Simulated Checkout
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 flex items-center gap-2.5 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  <strong>Demo mode:</strong> No real card is charged. Click{" "}
                  <em>&quot;Pay £{BOOKING_FEE_GBP} Booking Fee&quot;</em> below
                  to simulate a successful payment and save your booking.
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Name on Card
                  </label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Test Card Number
                  </label>
                  <div className="relative mt-1.5">
                    <CreditCard className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Expiry
                  </label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    CVC
                  </label>
                  <input
                    type="text"
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              {paymentError && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                  {paymentError}
                </div>
              )}

              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  disabled={isPaying}
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isPaying}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing mock payment...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Pay £{BOOKING_FEE_GBP} Booking Fee
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* STEP 6: CONFIRMATION */}
          {step === 6 && confirmedBooking && (
            <div className="mx-auto max-w-3xl rounded-3xl border border-emerald-200 bg-white p-6 shadow-lg dark:border-emerald-800 dark:bg-slate-900 sm:p-10">
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <span className="mt-4 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  Mock Payment Confirmed
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                  Your Glasgow mechanic is booked!
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  A simulated confirmation has been logged for{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {confirmedBooking.customer.email}
                  </strong>
                  .
                </p>

                <div className="mt-5 inline-flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 px-6 py-3 dark:border-slate-800 dark:bg-slate-950">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Booking Reference
                  </span>
                  <span className="font-mono text-2xl font-extrabold tracking-wider text-emerald-700 dark:text-emerald-400">
                    {confirmedBooking.reference}
                  </span>
                </div>
              </div>

              <div className="mt-8 grid gap-4 border-y border-slate-200 py-6 dark:border-slate-800 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Appointment Window
                  </p>
                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    {confirmedBooking.date} · {confirmedBooking.timeSlot}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {confirmedBooking.areaLabel}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 font-bold text-slate-900 dark:text-white">
                    {confirmedBooking.customer.address}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-400">
                    {confirmedBooking.postcode}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Customer
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {confirmedBooking.customer.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {confirmedBooking.customer.phone} ·{" "}
                    {confirmedBooking.customer.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Payment Summary
                  </p>
                  <p className="mt-1 font-semibold text-emerald-700 dark:text-emerald-400">
                    £{confirmedBooking.bookingFeeGbp} booking fee paid (Card ••••{" "}
                    {confirmedBooking.paymentMethodLast4})
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Est. £{confirmedBooking.servicesTotalGbp} repair balance due
                    on completion
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Selected Services
                </p>
                <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950">
                  {confirmedBooking.services.map((svc) => (
                    <li
                      key={svc.id}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {svc.name}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        £{svc.priceGbp}
                      </span>
                    </li>
                  ))}
                </ul>
                {confirmedBooking.customer.notes && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                    <strong>Bike notes:</strong>{" "}
                    {confirmedBooking.customer.notes}
                  </p>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                >
                  <ShieldCheck className="h-4 w-4" />
                  View in Admin Dashboard
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Return Home
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Booking Summary Sidebar (Steps 1–5) */}
        {step < 6 && (
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Booking Summary
              </h3>

              <div className="mt-4 space-y-4 text-sm">
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">
                    Postcode
                  </span>
                  <span className="text-right font-semibold text-slate-900 dark:text-white">
                    {postcodeResult?.inServiceArea ? (
                      <>
                        <span className="font-mono text-emerald-700 dark:text-emerald-400">
                          {postcodeResult.normalized}
                        </span>
                        <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          {postcodeResult.areaLabel}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">
                        Not verified yet
                      </span>
                    )}
                  </span>
                </div>

                <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>Services</span>
                    {totalDuration > 0 && (
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        ~{totalDuration} min
                      </span>
                    )}
                  </div>
                  {selectedServices.length === 0 ? (
                    <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                      No services selected yet
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {selectedServices.map((s) => (
                        <li
                          key={s.id}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-slate-700 dark:text-slate-300 pr-2">
                            {s.name}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            £{s.priceGbp}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">
                    Slot
                  </span>
                  <span className="text-right text-xs font-semibold text-slate-900 dark:text-white">
                    {selectedDate && selectedTimeSlot ? (
                      <>
                        {selectedDate}
                        <span className="block font-normal text-emerald-700 dark:text-emerald-400">
                          {selectedTimeSlot}
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">
                        Not selected yet
                      </span>
                    )}
                  </span>
                </div>

                <div className="space-y-1.5 pt-1 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                    <span>Call-out / booking fee (due now)</span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      £{BOOKING_FEE_GBP}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                    <span>Est. repairs (due on completion)</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      £{servicesTotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                    <span>Estimated Total</span>
                    <span>£{servicesTotal + BOOKING_FEE_GBP}</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
