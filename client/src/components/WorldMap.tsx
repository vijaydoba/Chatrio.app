import React, { useMemo } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import landTopo from "world-atlas/land-110m.json";
import type { MetMap } from "../passport";

// Real world map: actual coastlines from world-atlas (Natural Earth 110m),
// projected with d3-geo and filled with a dot pattern for the "dotted globe"
// look. A glowing pin drops at each met country's real coordinates, projected
// through the same projection so it lands exactly on the map.

const W = 380;
const H = 190;
const landGeo = feature(landTopo as any, (landTopo as any).objects.land) as any;
const projection = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], landGeo);
const landPath = geoPath(projection)(landGeo) || "";

export default function WorldMap({ met }: { met: MetMap }) {
  const pins = useMemo(() => {
    return Object.entries(met)
      .filter(([, c]) => Array.isArray(c.ll))
      .map(([code, c]) => {
        const [lat, lon] = c.ll as [number, number];
        const p = projection([lon, lat]);
        return p ? { code, x: p[0], y: p[1], title: c.name || code } : null;
      })
      .filter(Boolean) as { code: string; x: number; y: number; title: string }[];
  }, [met]);

  return (
    <div className="pp-map">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" className="pp-world" aria-hidden="true">
        <defs>
          <pattern id="pp-dots" width="2.6" height="2.6" patternUnits="userSpaceOnUse">
            <circle cx="0.75" cy="0.75" r="0.62" fill="currentColor" />
          </pattern>
        </defs>
        <path d={landPath} fill="url(#pp-dots)" className="pp-world-land" />
        {pins.map((d) => (
          <g key={d.code}>
            <circle cx={d.x} cy={d.y} r={4} className="pp-world-halo">
              <title>{d.title}</title>
            </circle>
            <circle cx={d.x} cy={d.y} r={1.8} className="pp-world-pin" />
          </g>
        ))}
      </svg>
      {pins.length === 0 && <div className="pp-map-empty">Your map lights up as you meet people around the world 🌍</div>}
    </div>
  );
}
