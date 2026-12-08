type Stop = { city: string; lat: number; lng: number };

// Reference cities drawn faintly for orientation.
const REF: Stop[] = [
  { city: "Beijing", lat: 39.9, lng: 116.4 },
  { city: "Shanghai", lat: 31.23, lng: 121.47 },
  { city: "Xi'an", lat: 34.34, lng: 108.94 },
  { city: "Chengdu", lat: 30.66, lng: 104.07 },
  { city: "Guilin", lat: 25.27, lng: 110.29 },
  { city: "Hong Kong", lat: 22.32, lng: 114.17 },
  { city: "Kunming", lat: 25.04, lng: 102.71 },
  { city: "Lhasa", lat: 29.65, lng: 91.1 },
  { city: "Harbin", lat: 45.8, lng: 126.6 },
  { city: "Ürümqi", lat: 43.8, lng: 87.6 },
];

const W = 640, H = 480;
const LNG = [84, 130] as const, LAT = [18, 48] as const;
const x = (lng: number) => ((lng - LNG[0]) / (LNG[1] - LNG[0])) * W;
const y = (lat: number) => H - ((lat - LAT[0]) / (LAT[1] - LAT[0])) * H;

/** Lightweight schematic route map (no third-party map SDK or API key, zero JS). */
export function RouteMap({ stops, title }: { stops: Stop[]; title: string }) {
  if (!stops.length) return null;
  const path = stops.map((s, i) => `${i ? "L" : "M"}${x(s.lng).toFixed(1)},${y(s.lat).toFixed(1)}`).join(" ");
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full bg-rice" role="img" aria-label={`Route map: ${stops.map((s) => s.city).join(" to ")}`}>
        <title>{title}</title>
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={"v" + i} x1={(i * W) / 8} x2={(i * W) / 8} y1={0} y2={H} stroke="#e2dccf" strokeWidth={1} />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={"h" + i} y1={(i * H) / 6} y2={(i * H) / 6} x1={0} x2={W} stroke="#e2dccf" strokeWidth={1} />
        ))}
        {REF.filter((r) => !stops.some((s) => s.city === r.city)).map((r) => (
          <g key={r.city} opacity={0.45}>
            <circle cx={x(r.lng)} cy={y(r.lat)} r={3} fill="#66615a" />
            <text x={x(r.lng) + 6} y={y(r.lat) + 4} fontSize={12} fill="#66615a">{r.city}</text>
          </g>
        ))}
        <path d={path} fill="none" stroke="#b08d57" strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" />
        {stops.map((s, i) => (
          <g key={s.city + i}>
            <circle cx={x(s.lng)} cy={y(s.lat)} r={11} fill="#1d3b33" />
            <text x={x(s.lng)} y={y(s.lat) + 4} fontSize={11} fontWeight={700} fill="#fff" textAnchor="middle">{i + 1}</text>
            <text x={x(s.lng) + 15} y={y(s.lat) + 5} fontSize={15} fontWeight={600} fill="#1f1f1d">{s.city}</text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 text-[12px] text-stone">Schematic route map, not to scale.</figcaption>
    </figure>
  );
}
