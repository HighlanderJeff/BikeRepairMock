export function GlasgowMapIllustration() {
  const zones = [
    { label: "North", codes: "G20–G23", x: 245, y: 78 },
    { label: "West End", codes: "G11–G14", x: 118, y: 145 },
    { label: "City Centre", codes: "G1–G5", x: 248, y: 168 },
    { label: "East End", codes: "G31–G34", x: 382, y: 158 },
    { label: "South West", codes: "G51–G53", x: 138, y: 248 },
    { label: "Southside", codes: "G41–G44", x: 278, y: 262 },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-4 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
      <div className="mb-3 flex items-center justify-between px-1">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Mobile Van Coverage Map
          </span>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Greater Glasgow Service Zones
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border dark:border-emerald-800">
          <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          24 Postcode Districts
        </span>
      </div>

      <svg
        viewBox="0 0 500 330"
        className="w-full h-auto rounded-xl bg-slate-100/80 border border-slate-200/70 dark:bg-slate-950 dark:border-slate-800"
        role="img"
        aria-label="Stylised map of Glasgow postcode coverage zones"
      >
        {/* Subtle grid */}
        <defs>
          <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path
              d="M 25 0 L 0 0 0 25"
              fill="none"
              className="stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="500" height="330" fill="url(#grid)" />

        {/* Coverage radius halo */}
        <ellipse
          cx="250"
          cy="175"
          rx="200"
          ry="130"
          fill="#10b981"
          fillOpacity="0.1"
          stroke="#10b981"
          strokeOpacity="0.4"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        {/* River Clyde stylized path */}
        <path
          d="M 15 190 C 90 198, 150 205, 225 196 C 285 188, 330 212, 400 228 C 440 236, 470 245, 495 258"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="12"
          strokeLinecap="round"
          strokeOpacity="0.5"
        />
        <text
          x="395"
          y="246"
          className="fill-sky-600 dark:fill-sky-400"
          fontSize="10"
          fontWeight="600"
          fontFamily="sans-serif"
        >
          River Clyde
        </text>

        {/* M8 corridor hint */}
        <path
          d="M 25 225 Q 150 180 248 158 T 480 128"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeOpacity="0.5"
        />

        {/* Zone pins */}
        {zones.map((z) => (
          <g key={z.label} transform={`translate(${z.x}, ${z.y})`}>
            <circle r="18" fill="#10b981" fillOpacity="0.18" />
            <circle r="6" fill="#059669" stroke="#ffffff" strokeWidth="2" />
            <rect
              x="-52"
              y="-36"
              width="104"
              height="26"
              rx="6"
              className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
              strokeWidth="1"
            />
            <text
              x="0"
              y="-24"
              textAnchor="middle"
              className="fill-slate-900 dark:fill-slate-100"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              {z.label}
            </text>
            <text
              x="0"
              y="-14"
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-emerald-400"
              fontSize="8.5"
              fontWeight="600"
              fontFamily="monospace"
            >
              {z.codes}
            </text>
          </g>
        ))}
      </svg>

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 px-1">
        Coverage is driven by{" "}
        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          config/serviceAreas.ts
        </code>
        . Enter your postcode to check availability instantly.
      </p>
    </div>
  );
}
