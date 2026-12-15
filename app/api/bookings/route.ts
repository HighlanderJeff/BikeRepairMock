import { NextResponse } from "next/server";
import { createBooking, getBookings } from "@/lib/bookings";
import type { CreateBookingPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bookings = await getBookings();
    return NextResponse.json({ bookings });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load bookings.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateBookingPayload;
    const booking = await createBooking(body);
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
