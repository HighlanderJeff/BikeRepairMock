import { NextResponse } from "next/server";
import { getBookedSlotKeys } from "@/lib/bookings";
import { generateAvailableDays } from "@/lib/slots";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bookedKeys = await getBookedSlotKeys();
    const days = generateAvailableDays(bookedKeys, 14);
    return NextResponse.json({ days });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load time slots.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
