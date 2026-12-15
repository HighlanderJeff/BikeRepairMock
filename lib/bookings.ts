import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { BOOKING_FEE_GBP, checkPostcodeCoverage } from "@/config/serviceAreas";
import { getServiceById } from "@/config/services";
import type {
  Booking,
  BookingStatus,
  BookedService,
  CreateBookingPayload,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");

function getFutureDateIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildSeedBookings(): Booking[] {
  const now = new Date();
  return [
    {
      id: "seed-booking-1",
      reference: "GLW-2026-4812",
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 18).toISOString(),
      status: "confirmed",
      postcode: "G12 8QQ",
      outwardCode: "G12",
      areaLabel: "West End (G12)",
      services: [
        {
          id: "full-service",
          name: "Full Mobile Service & Safety Overhaul",
          priceGbp: 75,
          durationMinutes: 90,
        },
      ],
      date: getFutureDateIso(2),
      timeSlot: "10:00 - 12:00",
      customer: {
        name: "Callum MacLeod",
        phone: "07700 900412",
        email: "callum.macleod@example.co.uk",
        address: "Flat 2/1, 48 Byres Road, Glasgow",
        notes: "Specialized Sirrus hybrid — front brake rubbing slightly after wet commute.",
      },
      bookingFeeGbp: BOOKING_FEE_GBP,
      servicesTotalGbp: 75,
      estimatedTotalGbp: 75 + BOOKING_FEE_GBP,
      paymentStatus: "paid_mock",
      paymentMethodLast4: "4242",
    },
    {
      id: "seed-booking-2",
      reference: "GLW-2026-4819",
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 6).toISOString(),
      status: "en_route",
      postcode: "G41 3AB",
      outwardCode: "G41",
      areaLabel: "Southside (G41)",
      services: [
        {
          id: "puncture-repair",
          name: "Puncture Repair & Tube Replacement",
          priceGbp: 22,
          durationMinutes: 30,
        },
        {
          id: "gear-tuning",
          name: "Gear Indexing & Drivetrain Tune",
          priceGbp: 35,
          durationMinutes: 45,
        },
      ],
      date: getFutureDateIso(1),
      timeSlot: "14:00 - 16:00",
      customer: {
        name: "Fiona Stewart",
        phone: "07700 900885",
        email: "fiona.stewart@example.co.uk",
        address: "112 Kilmarnock Road, Shawlands, Glasgow",
        notes: "Rear tyre flat (700x28c Presta valve) and skipping in middle gears.",
      },
      bookingFeeGbp: BOOKING_FEE_GBP,
      servicesTotalGbp: 57,
      estimatedTotalGbp: 57 + BOOKING_FEE_GBP,
      paymentStatus: "paid_mock",
      paymentMethodLast4: "8819",
    },
    {
      id: "seed-booking-3",
      reference: "GLW-2026-4795",
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48).toISOString(),
      status: "completed",
      postcode: "G3 8EX",
      outwardCode: "G3",
      areaLabel: "City Centre & Finnieston (G3)",
      services: [
        {
          id: "chain-replacement",
          name: "Chain Replacement & Wear Check",
          priceGbp: 40,
          durationMinutes: 35,
        },
        {
          id: "brake-adjustment",
          name: "Brake Adjustment & Pad Fit",
          priceGbp: 30,
          durationMinutes: 40,
        },
      ],
      date: getFutureDateIso(0),
      timeSlot: "08:00 - 10:00",
      customer: {
        name: "Alistair Reid",
        phone: "07700 900193",
        email: "alistair.reid@example.co.uk",
        address: "19 Argyle Street, Finnieston, Glasgow",
        notes: "11-speed Shimano 105 road bike. Parked in courtyard bike shed.",
      },
      bookingFeeGbp: BOOKING_FEE_GBP,
      servicesTotalGbp: 70,
      estimatedTotalGbp: 70 + BOOKING_FEE_GBP,
      paymentStatus: "paid_mock",
      paymentMethodLast4: "1104",
    },
  ];
}

async function ensureStore(): Promise<Booking[]> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(BOOKINGS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Booking[];
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // File does not exist or is invalid; seed it below
  }
  const seeded = buildSeedBookings();
  await fs.writeFile(BOOKINGS_FILE, JSON.stringify(seeded, null, 2), "utf-8");
  return seeded;
}

async function writeBookings(bookings: Booking[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), "utf-8");
}

export async function getBookings(): Promise<Booking[]> {
  const bookings = await ensureStore();
  return [...bookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getBookingByIdOrRef(idOrRef: string): Promise<Booking | null> {
  const bookings = await ensureStore();
  const normalized = idOrRef.trim().toUpperCase();
  return (
    bookings.find(
      (b) => b.id === idOrRef || b.reference.toUpperCase() === normalized
    ) ?? null
  );
}

export async function getBookedSlotKeys(): Promise<Set<string>> {
  const bookings = await ensureStore();
  const keys = new Set<string>();
  for (const b of bookings) {
    if (b.status !== "cancelled") {
      keys.add(`${b.date}|${b.timeSlot}`);
    }
  }
  return keys;
}

function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const digits = crypto.randomInt(1000, 9999);
  return `GLW-${year}-${digits}`;
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const postcodeCheck = checkPostcodeCoverage(payload.postcode);
  if (!postcodeCheck.validFormat || !postcodeCheck.inServiceArea || !postcodeCheck.outwardCode) {
    throw new Error(postcodeCheck.error ?? "Invalid or unsupported postcode.");
  }

  if (!Array.isArray(payload.serviceIds) || payload.serviceIds.length === 0) {
    throw new Error("Please select at least one repair service.");
  }

  const services: BookedService[] = [];
  for (const id of payload.serviceIds) {
    const svc = getServiceById(id);
    if (!svc) {
      throw new Error(`Unknown service ID: ${id}`);
    }
    services.push({
      id: svc.id,
      name: svc.name,
      priceGbp: svc.priceGbp,
      durationMinutes: svc.durationMinutes,
    });
  }

  if (!payload.date || !payload.timeSlot) {
    throw new Error("Please select a date and time slot.");
  }

  const customer = payload.customer;
  if (
    !customer?.name?.trim() ||
    !customer?.phone?.trim() ||
    !customer?.email?.trim() ||
    !customer?.address?.trim()
  ) {
    throw new Error("Name, phone, email, and address are required.");
  }

  const bookings = await ensureStore();
  const servicesTotalGbp = services.reduce((sum, s) => sum + s.priceGbp, 0);
  const bookingFeeGbp = BOOKING_FEE_GBP;

  let reference = generateBookingReference();
  while (bookings.some((b) => b.reference === reference)) {
    reference = generateBookingReference();
  }

  const newBooking: Booking = {
    id: crypto.randomUUID(),
    reference,
    createdAt: new Date().toISOString(),
    status: "confirmed",
    postcode: postcodeCheck.normalized,
    outwardCode: postcodeCheck.outwardCode,
    areaLabel: postcodeCheck.areaLabel ?? `Glasgow (${postcodeCheck.outwardCode})`,
    services,
    date: payload.date,
    timeSlot: payload.timeSlot,
    customer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email.trim(),
      address: customer.address.trim(),
      notes: (customer.notes ?? "").trim(),
    },
    bookingFeeGbp,
    servicesTotalGbp,
    estimatedTotalGbp: servicesTotalGbp + bookingFeeGbp,
    paymentStatus: "paid_mock",
    paymentMethodLast4: (payload.paymentMethodLast4 || "4242").slice(-4),
  };

  bookings.unshift(newBooking);
  await writeBookings(bookings);
  return newBooking;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<Booking | null> {
  const validStatuses: BookingStatus[] = [
    "confirmed",
    "en_route",
    "completed",
    "cancelled",
  ];
  if (!validStatuses.includes(status)) {
    throw new Error("Invalid booking status.");
  }

  const bookings = await ensureStore();
  const index = bookings.findIndex((b) => b.id === id);
  if (index === -1) return null;

  bookings[index] = {
    ...bookings[index],
    status,
  };
  await writeBookings(bookings);
  return bookings[index];
}
