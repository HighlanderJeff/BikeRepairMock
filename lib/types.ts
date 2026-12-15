export type BookingStatus = "confirmed" | "en_route" | "completed" | "cancelled";

export interface BookedService {
  id: string;
  name: string;
  priceGbp: number;
  durationMinutes: number;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

export interface Booking {
  id: string;
  reference: string;
  createdAt: string;
  status: BookingStatus;
  postcode: string;
  outwardCode: string;
  areaLabel: string;
  services: BookedService[];
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00 - 12:00"
  customer: CustomerDetails;
  bookingFeeGbp: number;
  servicesTotalGbp: number;
  estimatedTotalGbp: number;
  paymentStatus: "paid_mock";
  paymentMethodLast4: string;
}

export interface CreateBookingPayload {
  postcode: string;
  serviceIds: string[];
  date: string;
  timeSlot: string;
  customer: CustomerDetails;
  paymentMethodLast4?: string;
}

export interface TimeSlotOption {
  id: string;
  label: string;
  available: boolean;
  reason?: "unavailable" | "booked";
}

export interface DaySlots {
  date: string; // YYYY-MM-DD
  dayName: string; // e.g. "Thu"
  dayNumber: string; // e.g. "17"
  monthShort: string; // e.g. "Dec"
  fullLabel: string; // e.g. "Thu, 17 Dec"
  slots: TimeSlotOption[];
}
