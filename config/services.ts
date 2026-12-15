export interface ServiceItem {
  id: string;
  name: string;
  shortDescription: string;
  priceGbp: number;
  durationMinutes: number;
  category: "Quick Fix" | "Tuning" | "Servicing" | "Specialist";
  popular?: boolean;
}

export const BIKE_SERVICES: ServiceItem[] = [
  {
    id: "puncture-repair",
    name: "Puncture Repair & Tube Replacement",
    shortDescription:
      "New quality inner tube fitted, tyre inspected for glass/thorns, and pressure set.",
    priceGbp: 22,
    durationMinutes: 30,
    category: "Quick Fix",
    popular: true,
  },
  {
    id: "brake-adjustment",
    name: "Brake Adjustment & Pad Fit",
    shortDescription:
      "Cable or hydraulic caliper alignment, lever feel tune, and fresh brake pads if worn.",
    priceGbp: 30,
    durationMinutes: 40,
    category: "Tuning",
  },
  {
    id: "gear-tuning",
    name: "Gear Indexing & Drivetrain Tune",
    shortDescription:
      "Front and rear derailleur alignment, hanger check, cable tensioning, and chain lube.",
    priceGbp: 35,
    durationMinutes: 45,
    category: "Tuning",
    popular: true,
  },
  {
    id: "chain-replacement",
    name: "Chain Replacement & Wear Check",
    shortDescription:
      "Supply and fit a new 8–12 speed chain, cassette wear check, and shifting calibration.",
    priceGbp: 40,
    durationMinutes: 35,
    category: "Quick Fix",
  },
  {
    id: "wheel-truing",
    name: "Wheel Truing & Spoke Tension",
    shortDescription:
      "Straighten buckled rims on our mobile truing stand and balance spoke tension.",
    priceGbp: 32,
    durationMinutes: 45,
    category: "Tuning",
  },
  {
    id: "full-service",
    name: "Full Mobile Service & Safety Overhaul",
    shortDescription:
      "Complete 32-point check: brakes, gears, wheels, headset, bottom bracket, and bolt torque.",
    priceGbp: 75,
    durationMinutes: 90,
    category: "Servicing",
    popular: true,
  },
  {
    id: "ebike-check",
    name: "E-Bike Safety & Mechanical Service",
    shortDescription:
      "Heavy-duty brake & drivetrain service tailored for commuter and cargo e-bikes.",
    priceGbp: 85,
    durationMinutes: 90,
    category: "Specialist",
  },
  {
    id: "bike-build",
    name: "New Bike Box Build & Setup",
    shortDescription:
      "Assemble your boxed online bike at home, torque-check every bolt, and dial in fit.",
    priceGbp: 55,
    durationMinutes: 60,
    category: "Specialist",
  },
];

export function getServiceById(id: string): ServiceItem | undefined {
  return BIKE_SERVICES.find((s) => s.id === id);
}
