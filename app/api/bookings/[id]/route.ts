import { NextResponse } from "next/server";
import { getBookingByIdOrRef, updateBookingStatus } from "@/lib/bookings";
import type { BookingStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const booking = await getBookingByIdOrRef(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  return NextResponse.json({ booking });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: BookingStatus };
    if (!body.status) {
      return NextResponse.json(
        { error: "Status is required." },
        { status: 400 }
      );
    }
    const updated = await updateBookingStatus(id, body.status);
    if (!updated) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ booking: updated });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update booking.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
