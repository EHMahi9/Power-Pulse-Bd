"use client";

import React, { useMemo, useState } from "react";
import { BD_DISTRICTS, type BdDistrict } from "@/domain/districts/bd-64";
import { useApp } from "@/components/providers/AppProviders";

interface RadarProps {
  activeByDistrict: Record<string, number>;
  onSelectDistrict?: (code: string) => void;
}

/**
 * Geographically accurate equirectangular projection using verified lat/lng
 * from BD_DISTRICTS (Rangpur NW ~25.7N/89.2E, Sylhet NE ~24.9N/91.9E,
 * Cox's Bazar SE ~21.4N/92.0E, Satkhira SW ~22.7N/89.1E).
 * Fixes the legacy bd-grid-map.svg Sylhet/Rangpur swap permanently.
 */
const WIDTH = 420;
const HEIGHT = 520;
const PAD = 34;
const MIN_LAT = 20.6;
const MAX_LAT = 26.65;
const MIN_LNG = 88.0;
const MAX_LNG = 92.7;

const DIVISION_COLORS: Record<string, string> = {
  Dhaka: "#60A5FA",
  Chattogram: "#34D399",
  Rajshahi: "#FBBF24",
  Khulna: "#A78BFA",
  Barishal: "#2DD4BF",
  Sylhet: "#F472B6",
  Rangpur: "#38BDF8",
  Mymensingh: "#FB923C"
};

function project(lat: number, lng: number): { x: number; y: number } {
  const x = PAD + ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * (WIDTH - PAD * 2);
  const y = PAD + ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * (HEIGHT - PAD * 2);
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

// Simplified real-coordinate outer contour of Bangladesh (clockwise from NW Panchagarh)
const BD_CONTOUR_LATLNG: ReadonlyArray<readonly [number, number]> = [
  [26.6, 88.4],
  [26.2, 89.0],
  [26.1, 89.7],
  [25.6, 89.9],
  [25.1, 90.0],
  [25.2, 91.2],
  [25.1, 92.0],
  [24.9, 92.4],
  [24.2, 92.1],
  [23.7, 91.4],
  [22.9, 91.5],
  [22.7, 92.3],
  [21.6, 92.6],
  [20.7, 92.3],
  [21.4, 91.9],
  [22.2, 91.8],
  [22.4, 90.9],
  [21.9, 90.2],
  [21.7, 89.4],
  [22.2, 89.0],
  [23.1, 88.8],
  [23.9, 88.6],
  [24.6, 88.1],
  [25.5, 88.1],
  [26.2, 88.2]
];

export function BangladeshRadarMap({ activeByDistrict, onSelectDistrict }: RadarProps) {
  const { locale } = useApp();
  const [selected, setSelected] = useState<BdDistrict | null>(null);

  const outlinePath = useMemo(() => {
    const pts = BD_CONTOUR_LATLNG.map(([lat, lng]) => project(lat, lng));
    return (
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ") + " Z"
    );
  }, []);

  const nodes = useMemo(
    () =>
      BD_DISTRICTS.map((d) => ({
        district: d,
        ...project(d.lat, d.lng),
        count: activeByDistrict[d.code] ?? 0
      })),
    [activeByDistrict]
  );

  const divisionLabels = useMemo(() => {
    const anchors: { label: string; lat: number; lng: number }[] = [
      { label: "Rangpur", lat: 25.85, lng: 89.05 },
      { label: "Mymensingh", lat: 24.85, lng: 90.45 },
      { label: "Sylhet", lat: 24.88, lng: 91.85 },
      { label: "Rajshahi", lat: 24.45, lng: 88.7 },
      { label: "Dhaka", lat: 23.81, lng: 90.41 },
      { label: "Khulna", lat: 22.8, lng: 89.45 },
      { label: "Barishal", lat: 22.65, lng: 90.35 },
      { label: "Chattogram", lat: 22.35, lng: 91.85 }
    ];
    return anchors.map((a) => ({ ...a, ...project(a.lat, a.lng) }));
  }, []);

  const activeTotal = Object.values(activeByDistrict).reduce((a, b) => a + b, 0);

  return (
    <div className="rounded-2xl border border-white/15 bg-[#08162E] p-4 text-[#F8FAFC] sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#F8FAFC]">
            {locale === "bn" ? "৬৪ জেলার অবস্থানভিত্তিক রাডার" : "64-District Coordinate Radar"}
          </h3>
          <p className="text-xs text-[#CBD5E1]">
            {locale === "bn"
              ? "প্রকৃত অক্ষাংশ ও দ্রাঘিমাংশ অনুযায়ী স্থাপিত (রংপুর উত্তর-পশ্চিমে, সিলেট উত্তর-পূর্বে)।"
              : "Projected from real lat/lng (Rangpur NW, Sylhet NE). Click any dot to inspect."}
          </p>
        </div>
        <span className="rounded-full border border-[#FB7185]/40 bg-[#FB7185]/15 px-2.5 py-1 font-mono text-[11px] font-bold text-[#FB7185] tabular-nums">
          {activeTotal} {locale === "bn" ? "সক্রিয়" : "active"}
        </span>
      </div>

      <div className="relative mx-auto max-w-sm">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Geographically projected map of all 64 Bangladesh districts showing active outage reports"
          className="h-auto w-full"
        >
          {/* Subtle graticule lines */}
          {[22, 23, 24, 25, 26].map((lat) => {
            const { y } = project(lat, MIN_LNG);
            return (
              <line
                key={`lat-${lat}`}
                x1={PAD}
                y1={y}
                x2={WIDTH - PAD}
                y2={y}
                stroke="rgba(148,163,184,0.1)"
                strokeDasharray="3 5"
              />
            );
          })}
          {[89, 90, 91, 92].map((lng) => {
            const { x } = project(MIN_LAT, lng);
            return (
              <line
                key={`lng-${lng}`}
                x1={x}
                y1={PAD}
                x2={x}
                y2={HEIGHT - PAD}
                stroke="rgba(148,163,184,0.1)"
                strokeDasharray="3 5"
              />
            );
          })}

          {/* Simplified Bangladesh outline */}
          <path
            d={outlinePath}
            fill="#0F2142"
            stroke="rgba(148, 163, 184, 0.45)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Subtle division labels */}
          {divisionLabels.map((lbl) => (
            <text
              key={lbl.label}
              x={lbl.x}
              y={lbl.y - 10}
              textAnchor="middle"
              fill="rgba(203, 213, 225, 0.55)"
              fontSize="9"
              fontWeight="600"
              className="pointer-events-none select-none"
            >
              {lbl.label}
            </text>
          ))}

          {/* 64 real district dots */}
          {nodes.map(({ district, x, y, count }) => {
            const isSelected = selected?.code === district.code;
            const fill = count > 0 ? "#FB7185" : (DIVISION_COLORS[district.division] ?? "#94A3B8");
            const r = count > 0 ? Math.min(10, 5.5 + count * 1.4) : isSelected ? 5.5 : 3.2;
            return (
              <g
                key={district.code}
                transform={`translate(${x}, ${y})`}
                role="button"
                tabIndex={0}
                aria-label={`${district.nameEn}: ${count} active reports`}
                className="cursor-pointer focus:outline-none"
                onClick={() => {
                  setSelected(district);
                  onSelectDistrict?.(district.code);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(district);
                    onSelectDistrict?.(district.code);
                  }
                }}
              >
                {count > 0 && (
                  <circle
                    r={r + 5}
                    fill="#FB7185"
                    opacity={0.28}
                    className="motion-safe:animate-pulse"
                  />
                )}
                <circle
                  r={r}
                  fill={fill}
                  stroke={isSelected ? "#FFD43B" : "#08162E"}
                  strokeWidth={isSelected ? 2 : 1}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected district readout */}
      <div className="mt-3 rounded-xl border border-white/10 bg-[#0F2142] px-3.5 py-2.5 text-xs">
        {selected ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="text-sm text-[#F8FAFC]">
                {locale === "bn" ? selected.nameBn : selected.nameEn}
              </strong>{" "}
              <span className="text-[#CBD5E1]">
                · {selected.division} · {selected.utility}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span className="text-[#FFD43B]">{selected.avgPsh.toFixed(2)} PSH</span>
              <span
                className={
                  (activeByDistrict[selected.code] ?? 0) > 0
                    ? "font-bold text-[#FB7185]"
                    : "text-[#34D399]"
                }
              >
                {activeByDistrict[selected.code] ?? 0} active
              </span>
            </div>
          </div>
        ) : (
          <p className="text-[#CBD5E1]">
            {locale === "bn"
              ? "বিস্তারিত দেখতে যেকোনো জেলার বিন্দুতে ক্লিক করুন (লাল = সক্রিয় রিপোর্ট)।"
              : "Click any of the 64 district points to inspect utility zone, PSH, and active reports (crimson = active)."}
          </p>
        )}
      </div>
    </div>
  );
}
