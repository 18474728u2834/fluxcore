// Line-drawn planet behind the sign-in screen. Decorative only.
const ACCENT = "#2f74a8";
const BG = "#08090c";

export function LoginPlanet() {
  const rings = Array.from({ length: 96 }, (_, i) => i + 1);
  const moonLines = Array.from({ length: 13 }, (_, i) => i);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 1000"
      className="pointer-events-none absolute left-1/2 top-[-70px] aspect-square w-[min(920px,170vw)] -translate-x-1/2 select-none"
    >
      <defs>
        <clipPath id="lp-sphere">
          <circle cx="520" cy="500" r="470" />
        </clipPath>
        <clipPath id="lp-moon">
          <circle cx="92" cy="232" r="38" />
        </clipPath>
        <radialGradient id="lp-shade" cx="42%" cy="16%" r="78%">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lp-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="20%" stopColor="#fff" />
          <stop offset="58%" stopColor="#000" />
        </linearGradient>
        <mask id="lp-mask">
          <rect width="1000" height="1000" fill="url(#lp-fade)" />
        </mask>
        <mask id="lp-shade-mask">
          <rect width="1000" height="1000" fill="url(#lp-shade)" />
        </mask>
      </defs>

      <g mask="url(#lp-mask)">
        <g clipPath="url(#lp-sphere)" mask="url(#lp-shade-mask)">
          <g transform="rotate(-14 400 150)" fill="none" stroke={ACCENT} strokeWidth="2.4">
            {rings.map((i) => (
              <ellipse key={i} cx="400" cy="150" rx={i * 9.5} ry={i * 6.4} />
            ))}
          </g>
          {/* the dark band of the ring crossing in front of the planet */}
          <path
            d="M -160 470 A 680 170 0 0 0 1200 470"
            transform="rotate(-14 520 470)"
            fill="none"
            stroke={BG}
            strokeWidth="44"
          />
        </g>
        <g clipPath="url(#lp-moon)" stroke={ACCENT} strokeWidth="2.6" opacity="0.9">
          {moonLines.map((i) => (
            <line key={i} x1="40" x2="140" y1={198 + i * 6} y2={198 + i * 6} />
          ))}
        </g>
      </g>
    </svg>
  );
}
