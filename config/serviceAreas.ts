/**
 * Configurable Glasgow Mobile Bike Repair Service Areas.
 *
 * To add or remove covered postcode areas, edit `ALLOWED_OUTWARD_CODES` below.
 * Outward codes are the first part of a UK postcode (e.g. "G12" from "G12 8QQ").
 */

export const BOOKING_FEE_GBP = 15;

export const ALLOWED_OUTWARD_CODES: readonly string[] = [
  // City Centre & Merchant City
  "G1",
  "G2",
  "G3",
  "G4",
  "G5",
  // West End
  "G11",
  "G12",
  "G13",
  "G14",
  // North Glasgow
  "G20",
  "G21",
  "G22",
  "G23",
  // East End
  "G31",
  "G32",
  "G33",
  "G34",
  // Southside
  "G41",
  "G42",
  "G43",
  "G44",
  // South West / Govan / Cardonald
  "G51",
  "G52",
  "G53",
];

export interface ServiceAreaGroup {
  region: string;
  neighbourhoods: string;
  codes: string[];
}

export const SERVICE_AREA_GROUPS: ServiceAreaGroup[] = [
  {
    region: "City Centre & Finnieston",
    neighbourhoods: "Merchant City, Blythswood, Finnieston, Garnethill, Gorbals",
    codes: ["G1", "G2", "G3", "G4", "G5"],
  },
  {
    region: "West End",
    neighbourhoods: "Partick, Hyndland, Hillhead, Kelvindale, Anniesland, Scotstoun",
    codes: ["G11", "G12", "G13", "G14"],
  },
  {
    region: "North Glasgow",
    neighbourhoods: "Maryhill, Springburn, Possilpark, Lambhill, Summerston",
    codes: ["G20", "G21", "G22", "G23"],
  },
  {
    region: "East End",
    neighbourhoods: "Dennistoun, Haghill, Shettleston, Tollcross, Riddrie, Easterhouse",
    codes: ["G31", "G32", "G33", "G34"],
  },
  {
    region: "Southside",
    neighbourhoods: "Shawlands, Pollokshields, Strathbungo, Govanhill, Newlands, Cathcart",
    codes: ["G41", "G42", "G43", "G44"],
  },
  {
    region: "South West",
    neighbourhoods: "Govan, Ibrox, Cardonald, Hillington, Pollok, Darnley",
    codes: ["G51", "G52", "G53"],
  },
];

// Standard UK postcode format regex (outward code + inward code)
const UK_POSTCODE_REGEX =
  /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/i;

export interface PostcodeCheckResult {
  validFormat: boolean;
  inServiceArea: boolean;
  normalized: string;
  outwardCode: string | null;
  areaLabel: string | null;
  error?: string;
}

export function normalizeUkPostcode(input: string): string {
  const cleaned = input.trim().toUpperCase().replace(/\s+/g, "");
  if (cleaned.length >= 5) {
    return `${cleaned.slice(0, -3)} ${cleaned.slice(-3)}`;
  }
  return input.trim().toUpperCase();
}

export function extractOutwardCode(input: string): string | null {
  const match = input.trim().toUpperCase().match(UK_POSTCODE_REGEX);
  return match ? match[1] : null;
}

export function getAreaLabelForOutwardCode(outwardCode: string): string | null {
  const upper = outwardCode.toUpperCase();
  const group = SERVICE_AREA_GROUPS.find((g) => g.codes.includes(upper));
  return group ? `${group.region} (${upper})` : null;
}

export function checkPostcodeCoverage(input: string): PostcodeCheckResult {
  const raw = input.trim();
  if (!raw) {
    return {
      validFormat: false,
      inServiceArea: false,
      normalized: "",
      outwardCode: null,
      areaLabel: null,
      error: "Please enter a UK postcode (e.g. G12 8QQ).",
    };
  }

  const match = raw.toUpperCase().match(UK_POSTCODE_REGEX);
  if (!match) {
    return {
      validFormat: false,
      inServiceArea: false,
      normalized: raw.toUpperCase(),
      outwardCode: null,
      areaLabel: null,
      error:
        "That doesn't look like a valid UK postcode. Try a full postcode like G12 8QQ or G41 3AB.",
    };
  }

  const outwardCode = match[1].toUpperCase();
  const inwardCode = match[2].toUpperCase();
  const normalized = `${outwardCode} ${inwardCode}`;
  const allowedSet = new Set(
    ALLOWED_OUTWARD_CODES.map((code) => code.toUpperCase())
  );
  const inServiceArea = allowedSet.has(outwardCode);

  if (!inServiceArea) {
    return {
      validFormat: true,
      inServiceArea: false,
      normalized,
      outwardCode,
      areaLabel: null,
      error: `Sorry, ${normalized} (${outwardCode}) is currently outside our Glasgow mobile service area.`,
    };
  }

  return {
    validFormat: true,
    inServiceArea: true,
    normalized,
    outwardCode,
    areaLabel: getAreaLabelForOutwardCode(outwardCode) ?? `Glasgow (${outwardCode})`,
  };
}
