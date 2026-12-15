"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Search,
  Wrench,
  Plus,
} from "lucide-react";
import type { Booking, BookingStatus } from "@/lib/types";

const STATUS_META: Record<
  BookingStatus,
  { label: string; badgeClass: string }
> = {
  confirmed: {
    label: "Confirmed",
    badgeClass:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800",
  },
  en_route: {
    label: "Mechanic En Route",
    badgeClass:
      "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800",
  },
  completed: {
    label: "Completed",
    badgeClass:
      "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800",
  },
};

export function AdminDashboard({
  initialBookings,
}: {
  initialBookings: Booking[];
}) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">(
    "all"
  );
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function refreshBookings() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { bookings: Booking[] };
        setBookings(data.bookings);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleStatusChange(id: string, status: BookingStatus) {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = (await res.json()) as { booking: Booking };
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? data.booking : b))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.reference.toLowerCase().includes(q) ||
        b.customer.name.toLowerCase().includes(q) ||
        b.postcode.toLowerCase().includes(q) ||
        b.areaLabel.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, search]);

  const stats = useMemo(() => {
    const active = bookings.filter(
      (b) => b.status === "confirmed" || b.status === "en_route"
    ).length;
    const feesCollected = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.bookingFeeGbp, 0);
    const estRepairValue = bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.servicesTotalGbp, 0);
    return {
      total: bookings.length,
      active,
      feesCollected,
      estRepairValue,
    };
  }, [bookings]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Mechanic Dispatch Console
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Glasgow Bookings Admin
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Stored locally in{" "}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              data/bookings.json
            </code>
            . Update job statuses or create a new test booking.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refreshBookings}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            New Booking
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total Bookings
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Active / Upcoming
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
            {stats.active}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Call-Out Fees Paid
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            £{stats.feesCollected}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Est. Repair Pipeline
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            £{stats.estRepairValue}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            ["all", "confirmed", "en_route", "completed", "cancelled"] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? "bg-slate-900 text-white dark:bg-emerald-600"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {st === "all" ? "All" : STATUS_META[st].label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ref, name, postcode..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Bookings List */}
      <div className="mt-5 space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            No bookings match your current filter.
          </div>
        ) : (
          filtered.map((booking) => {
            const meta = STATUS_META[booking.status];
            return (
              <div
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                      {booking.reference}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <MapPin className="h-3 w-3" />
                      {booking.postcode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {booking.date} · {booking.timeSlot}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`status-${booking.id}`}
                      className="text-xs font-medium text-slate-500 dark:text-slate-400"
                    >
                      Status:
                    </label>
                    <select
                      id={`status-${booking.id}`}
                      value={booking.status}
                      disabled={updatingId === booking.id}
                      onChange={(e) =>
                        handleStatusChange(
                          booking.id,
                          e.target.value as BookingStatus
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="en_route">Mechanic En Route</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-12 text-xs">
                  <div className="md:col-span-4 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white text-sm">
                      {booking.customer.name}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      {booking.customer.address}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {booking.areaLabel}
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1 text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3 text-slate-400" />
                        {booking.customer.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3 w-3 text-slate-400" />
                        {booking.customer.email}
                      </span>
                    </div>
                  </div>

                  <div className="md:col-span-5">
                    <p className="font-semibold uppercase tracking-wider text-slate-400 text-[11px] flex items-center gap-1">
                      <Wrench className="h-3 w-3" />
                      Booked Repairs
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {booking.services.map((s) => (
                        <li
                          key={s.id}
                          className="flex items-center justify-between text-slate-700 dark:text-slate-300"
                        >
                          <span>{s.name}</span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            £{s.priceGbp}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {booking.customer.notes && (
                      <p className="mt-2 rounded-lg bg-slate-50 p-2 text-slate-600 dark:bg-slate-950 dark:text-slate-400">
                        <strong>Notes:</strong> {booking.customer.notes}
                      </p>
                    )}
                  </div>

                  <div className="md:col-span-3 flex flex-col justify-between rounded-xl bg-slate-50 p-3 border border-slate-100 dark:bg-slate-950 dark:border-slate-800">
                    <div className="space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Booking Fee (Paid)</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          £{booking.bookingFeeGbp}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Repairs (On-site)</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          £{booking.servicesTotalGbp}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
                      <span>Est. Total</span>
                      <span>£{booking.estimatedTotalGbp}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
