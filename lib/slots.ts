import type { DaySlots, TimeSlotOption } from "./types";

export const TIME_WINDOWS = [
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
] as const;

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function formatDateIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function generateAvailableDays(
  bookedSlotKeys: Set<string> = new Set(),
  daysCount = 14
): DaySlots[] {
  const days: DaySlots[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  for (let offset = 1; offset <= daysCount; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);

    const dateIso = formatDateIso(d);
    const dayOfWeek = d.getDay();
    const dayName = dayNames[dayOfWeek];
    const dayNumber = String(d.getDate());
    const monthShort = monthNames[d.getMonth()];

    const slots: TimeSlotOption[] = TIME_WINDOWS.map((windowLabel, idx) => {
      const slotKey = `${dateIso}|${windowLabel}`;
      if (bookedSlotKeys.has(slotKey)) {
        return {
          id: `${dateIso}-${idx}`,
          label: windowLabel,
          available: false,
          reason: "booked",
        };
      }

      // Sundays: no early 08:00 or late 16:00 slot
      if (dayOfWeek === 0 && (idx === 0 || idx === 4)) {
        return {
          id: `${dateIso}-${idx}`,
          label: windowLabel,
          available: false,
          reason: "unavailable",
        };
      }

      // Deterministic pseudo-random unavailability (~28% of slots)
      const h = hashString(`${dateIso}:${windowLabel}:glasgow-bike`);
      const isMockBusy = h % 100 < 28;

      return {
        id: `${dateIso}-${idx}`,
        label: windowLabel,
        available: !isMockBusy,
        reason: isMockBusy ? "unavailable" : undefined,
      };
    });

    // Guarantee at least 2 open slots per day (unless genuinely booked)
    const openCount = slots.filter((s) => s.available).length;
    if (openCount < 2) {
      for (const s of slots) {
        if (!s.available && s.reason === "unavailable") {
          s.available = true;
          s.reason = undefined;
          if (slots.filter((x) => x.available).length >= 2) break;
        }
      }
    }

    days.push({
      date: dateIso,
      dayName,
      dayNumber,
      monthShort,
      fullLabel: `${dayName}, ${dayNumber} ${monthShort}`,
      slots,
    });
  }

  return days;
}
